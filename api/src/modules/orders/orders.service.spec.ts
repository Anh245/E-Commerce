import { Prisma } from '@prisma/client';
import { OrdersService } from './orders.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('OrdersService authoritative pricing and inventory', () => {
  let db: ReturnType<typeof makeDatabase>;
  let service: OrdersService;
  const cod = {
    paymentMethod: 'COD' as const,
    confirmationKey: 'add11483-cada-4885-9c6a-550de212d490',
    shippingAddress: 'Test address',
    items: [{ productId: 'product-1', quantity: 2, price: 12340 }],
  };
  function makeDatabase() {
    const models = {
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
      product: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'product-1',
          isActive: true,
          currency: 'vnd',
          price: new Prisma.Decimal('12340'),
        }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        update: jest.fn(),
      },
      cart: {
        findFirst: jest.fn().mockResolvedValue(null),
        update: jest.fn().mockResolvedValue({}),
      },
      payment: {
        findUnique: jest
          .fn<Promise<{ id: string } | null>, [unknown]>()
          .mockResolvedValue(null),
      },
      order: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn(
          ({
            data,
          }: {
            data: {
              totalAmount: Prisma.Decimal;
              orderItems: { create: { price: Prisma.Decimal }[] };
              payments?: {
                create: {
                  paymentMethod: string;
                  status: string;
                  amount: Prisma.Decimal;
                };
              };
              orderNumber?: string;
            };
          }) =>
            Promise.resolve({
              ...data,
              id: 'order-1',
              orderItems: [],
              payments: data.payments?.create,
              user: null,
            }),
        ),
        findFirst: jest.fn().mockResolvedValue({
          id: 'order-1',
          status: 'PENDING',
          orderItems: [{ productId: 'product-1', quantity: 1 }],
        }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        update: jest
          .fn()
          .mockResolvedValue({ id: 'order-1', orderItems: [], user: null }),
      },
    };
    return {
      ...models,
      $transaction: jest.fn((fn: (tx: typeof models) => Promise<unknown>) =>
        fn(models),
      ),
    };
  }
  beforeEach(() => {
    db = makeDatabase();
    service = new OrdersService(db as unknown as PrismaService);
  });
  it('ignores submitted prices and snapshots database prices using decimal arithmetic', async () => {
    await service.create('user-1', {
      items: [{ productId: 'product-1', quantity: 2, price: 0.01 }],
      shippingAddress: 'Test address',
    });
    const created = db.order.create.mock.calls[0][0].data;
    expect(created.totalAmount.toString()).toBe('24680');
    expect(created.orderItems.create[0].price.toString()).toBe('12340');
  });
  it('merges duplicate products and reserves the combined quantity conditionally', async () => {
    await service.create('user-1', {
      items: [
        { productId: 'product-1', quantity: 2 },
        { productId: 'product-1', quantity: 3 },
      ],
      shippingAddress: 'Test',
    });
    expect(db.product.updateMany).toHaveBeenCalledTimes(1);
    expect(db.product.updateMany).toHaveBeenCalledWith({
      where: { id: 'product-1', isActive: true, stock: { gte: 5 } },
      data: { stock: { decrement: 5 } },
    });
  });
  it('rejects insufficient inventory without creating an order', async () => {
    db.product.updateMany.mockResolvedValue({ count: 0 });
    await expect(
      service.create('user-1', {
        items: [{ productId: 'product-1', quantity: 2 }],
        shippingAddress: 'Test',
      }),
    ).rejects.toThrow('Insufficient stock');
    expect(db.order.create).not.toHaveBeenCalled();
  });
  it('records a confirmed COD order with an unpaid payment and closes its cart', async () => {
    db.cart.findFirst.mockResolvedValue({ id: 'cart-1' });
    const response = await service.create('user-1', cod);
    const data = db.order.create.mock.calls[0][0].data;
    expect(data.orderNumber).toMatch(/^cod-[a-f0-9]{64}$/);
    expect(data.payments?.create.amount.toString()).toBe('24680');
    expect(response.data).toMatchObject({
      status: 'PROCESSING',
      paymentMethod: 'COD',
      paymentStatus: 'PENDING',
      total: 24680,
    });
    expect(db.cart.update).toHaveBeenCalledWith({
      where: { id: 'cart-1' },
      data: { checkedOut: true },
    });
  });
  it('returns an existing COD order on retry without reserving stock again', async () => {
    db.order.findUnique.mockResolvedValue({
      id: 'existing-cod',
      shippingAddress: cod.shippingAddress,
      status: 'PROCESSING',
      totalAmount: new Prisma.Decimal('24680'),
      currency: 'vnd',
      orderItems: [
        {
          productId: 'product-1',
          quantity: 2,
          price: new Prisma.Decimal('12340'),
          product: { name: 'Test product' },
        },
      ],
      payments: { paymentMethod: 'COD', status: 'PENDING' },
    });
    const response = await service.create('user-1', cod);
    expect(response.data.id).toBe('existing-cod');
    expect(db.$queryRaw).toHaveBeenCalledTimes(1);
    expect(db.product.updateMany).not.toHaveBeenCalled();
    expect(db.order.create).not.toHaveBeenCalled();
    await expect(
      service.create('user-1', {
        ...cod,
        shippingAddress: 'Different address',
      }),
    ).rejects.toThrow('Confirmation key already used');
  });
  it('requires a fresh COD review when the subtotal uses a stale price', async () => {
    await expect(
      service.create('user-1', {
        ...cod,
        items: [{ productId: 'product-1', quantity: 2, price: 10000 }],
      }),
    ).rejects.toThrow('COD review price changed');
    expect(db.product.updateMany).not.toHaveBeenCalled();
    expect(db.order.create).not.toHaveBeenCalled();
  });
  it.each([0, -1, 1.5])('rejects invalid quantity %s', async (quantity) => {
    await expect(
      service.create('user-1', {
        items: [{ productId: 'product-1', quantity }],
        shippingAddress: 'Test',
      }),
    ).rejects.toThrow('positive integer');
  });
  it('does not allow customers to change order status', async () => {
    await expect(
      service.update('order-1', { status: 'PROCESSING' }, 'user-1'),
    ).rejects.toThrow('Customers cannot change');
  });
  it('does not release stock twice when cancellation loses a race', async () => {
    db.order.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.cancel('order-1', 'user-1')).rejects.toThrow(
      'active payment',
    );
    expect(db.product.update).not.toHaveBeenCalled();
  });
  it('does not cancel an order after a payment has been reserved', async () => {
    db.payment.findUnique.mockResolvedValue({ id: 'pay-1' });
    await expect(service.cancel('order-1', 'user-1')).rejects.toThrow(
      'active payment',
    );
    expect(db.product.update).not.toHaveBeenCalled();
  });
});

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Package, CheckCircle2 } from 'lucide-react';

interface SupplierOrderItem {
  id: string;
  quoteId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  buyerName: string;
  orderStatus: string;
  createdAt: string;
}

export default function SupplierOrders() {
  const [orders, setOrders] = useState<SupplierOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'processing' | 'shipped'>('all');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch('/api/supplier/orders');
        if (response.ok) {
          const data = await response.json();
          setOrders(data.orders || []);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    return order.orderStatus.toLowerCase().includes(filter);
  });

  const getStatusColor = (status: string) => {
    const lowerStatus = status.toLowerCase();
    if (lowerStatus.includes('shipped')) return 'bg-green-100 text-green-800';
    if (lowerStatus.includes('processing')) return 'bg-blue-100 text-blue-800';
    if (lowerStatus.includes('pending')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Incoming Orders</h1>
        <p className="text-muted-foreground">Track and manage orders from buyers</p>
      </div>

      <Tabs defaultValue="all" onValueChange={(v: any) => setFilter(v)}>
        <TabsList>
          <TabsTrigger value="all">All Orders ({orders.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="processing">Processing</TabsTrigger>
          <TabsTrigger value="shipped">Shipped</TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="space-y-4 mt-6">
          {filteredOrders.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>No Orders</CardTitle>
                <CardDescription>
                  You don't have any orders in this status yet.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map(order => (
                <Card key={order.id} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Package className="w-5 h-5" />
                          {order.buyerName}
                        </CardTitle>
                        <CardDescription>
                          Created {new Date(order.createdAt).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <Badge className={getStatusColor(order.orderStatus)}>
                        {order.orderStatus}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Quantity</p>
                        <p className="text-lg font-semibold">{order.quantity} units</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Unit Price</p>
                        <p className="text-lg font-semibold">${order.unitPrice.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex justify-between font-semibold">
                        <span>Total Amount</span>
                        <span>${order.totalPrice.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                      {order.orderStatus === 'PROCESSING' && (
                        <Button size="sm">
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Mark as Shipped
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

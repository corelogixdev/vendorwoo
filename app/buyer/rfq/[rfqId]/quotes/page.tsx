'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

interface Quote {
  id: string;
  supplierId: string;
  supplierName: string;
  unitPrice: number;
  moq: number;
  deliveryTime: number;
  leadTime: number;
  certifications: string[];
  paymentTerms: string;
  warrantyPeriod: string;
  notes: string;
  rating?: number;
  quantity: number;
}

export default function QuotesComparison() {
  const params = useParams();
  const rfqId = params.rfqId as string;
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuotes, setSelectedQuotes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'price' | 'delivery' | 'rating'>('price');

  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        const response = await fetch(`/api/buyer/rfq/${rfqId}/quotes`);
        if (response.ok) {
          const data = await response.json();
          setQuotes(data.quotes || []);
        }
      } catch (error) {
        console.error('Error fetching quotes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotes();
  }, [rfqId]);

  const sortedQuotes = [...quotes].sort((a, b) => {
    if (sortBy === 'price') return a.unitPrice - b.unitPrice;
    if (sortBy === 'delivery') return a.deliveryTime - b.deliveryTime;
    if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
    return 0;
  });

  const handleSelectQuote = (quoteId: string) => {
    setSelectedQuotes(prev => 
      prev.includes(quoteId) 
        ? prev.filter(id => id !== quoteId)
        : [...prev, quoteId]
    );
  };

  const handleCheckout = async () => {
    try {
      const response = await fetch(`/api/buyer/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rfqId,
          quoteIds: selectedQuotes,
        }),
      });

      if (response.ok) {
        const { sessionUrl } = await response.json();
        window.location.href = sessionUrl;
      }
    } catch (error) {
      console.error('Error initiating checkout:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (quotes.length === 0) {
    return (
      <div className="container py-8">
        <Card>
          <CardHeader>
            <CardTitle>No Quotes Yet</CardTitle>
            <CardDescription>
              Quotes from suppliers will appear here once they submit their responses.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Compare Quotes</h1>
          <p className="text-muted-foreground">Review and select quotes from suppliers</p>
        </div>
        <div className="space-x-2">
          <Button
            variant={sortBy === 'price' ? 'default' : 'outline'}
            onClick={() => setSortBy('price')}
          >
            Price
          </Button>
          <Button
            variant={sortBy === 'delivery' ? 'default' : 'outline'}
            onClick={() => setSortBy('delivery')}
          >
            Delivery
          </Button>
          <Button
            variant={sortBy === 'rating' ? 'default' : 'outline'}
            onClick={() => setSortBy('rating')}
          >
            Rating
          </Button>
        </div>
      </div>

      <div className="grid gap-4">
        {sortedQuotes.map(quote => (
          <Card key={quote.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{quote.supplierName}</CardTitle>
                  {quote.rating && (
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline">★ {quote.rating}/5</Badge>
                    </div>
                  )}
                </div>
                <Button
                  variant={selectedQuotes.includes(quote.id) ? 'default' : 'outline'}
                  onClick={() => handleSelectQuote(quote.id)}
                >
                  {selectedQuotes.includes(quote.id) ? 'Selected' : 'Select'}
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Unit Price</p>
                  <p className="text-lg font-semibold">${quote.unitPrice.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total ({quote.quantity} units)</p>
                  <p className="text-lg font-semibold">
                    ${(quote.unitPrice * quote.quantity).toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Delivery Time</p>
                  <p className="text-lg font-semibold">{quote.deliveryTime} days</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">MOQ</p>
                  <p className="text-lg font-semibold">{quote.moq} units</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Payment Terms</p>
                  <p className="text-sm">{quote.paymentTerms}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Warranty</p>
                  <p className="text-sm">{quote.warrantyPeriod || 'Not specified'}</p>
                </div>
              </div>

              {quote.certifications && quote.certifications.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Certifications</p>
                  <div className="flex flex-wrap gap-2">
                    {quote.certifications.map(cert => (
                      <Badge key={cert} variant="secondary">{cert}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {quote.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">Notes from Supplier</p>
                  <p className="text-sm">{quote.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedQuotes.length > 0 && (
        <Card className="bg-muted/50 border-primary">
          <CardHeader>
            <CardTitle>Proceed to Checkout</CardTitle>
            <CardDescription>
              {selectedQuotes.length} quote{selectedQuotes.length !== 1 ? 's' : ''} selected
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleCheckout} size="lg" className="w-full md:w-auto">
              Proceed to Payment
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

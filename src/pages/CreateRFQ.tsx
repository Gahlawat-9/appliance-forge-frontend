import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { useRFQ } from '@/contexts/RFQContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Send, Upload } from 'lucide-react';
import axios from "axios";

const CreateRFQ = () => {
  const { addRFQ } = useRFQ();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    productName: '',
    specifications: '',
    expectedQuantity: '',
    targetDeliveryDate: '',
    notes: '',
    fileName: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!form.productName || !form.specifications || !form.expectedQuantity || !form.targetDeliveryDate) {
    toast.error('Please fill in all required fields');
    return;
  }

  try {
    // 🔥 SEND TO BACKEND
    await axios.post("http://localhost:5000/api/orders/create", {
      companyName: user?.company || "Test Company",
      productName: form.productName,
      quantity: parseInt(form.expectedQuantity),
      rate: 100, // temporary (since no price field)
      gst: 18,
      totalAmount: parseInt(form.expectedQuantity) * 100
    });

    // ✅ KEEP ORIGINAL UI FLOW
    addRFQ({
      productName: form.productName,
      specifications: form.specifications,
      expectedQuantity: parseInt(form.expectedQuantity),
      targetDeliveryDate: form.targetDeliveryDate,
      notes: form.notes,
      fileName: form.fileName || undefined,
      purchaserName: user?.name || '',
      purchaserCompany: user?.company || '',
    });

    toast.success('RFQ submitted successfully!');
    navigate('/purchaser');

  } catch (err) {
    console.log(err);
    toast.error("Backend error");
  }
};

  const updateField = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Create New RFQ</h2>
          <p className="text-sm text-muted-foreground">Submit a request for quotation to the factory</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Product Name *</label>
            <input
              type="text"
              value={form.productName}
              onChange={(e) => updateField('productName', e.target.value)}
              placeholder="e.g., Kitchen Chimney 90cm"
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Technical Specifications *</label>
            <textarea
              value={form.specifications}
              onChange={(e) => updateField('specifications', e.target.value)}
              placeholder="Describe materials, dimensions, features, certifications..."
              rows={4}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Expected Quantity *</label>
              <input
                type="number"
                value={form.expectedQuantity}
                onChange={(e) => updateField('expectedQuantity', e.target.value)}
                placeholder="500"
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Target Delivery Date *</label>
              <input
                type="date"
                value={form.targetDeliveryDate}
                onChange={(e) => updateField('targetDeliveryDate', e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Upload Reference File</label>
            <div
              className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => {
                updateField('fileName', 'reference-spec.pdf');
                toast.success('File attached');
              }}
            >
              <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                {form.fileName || 'Click to upload specifications or reference files'}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Additional Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Any special requirements, branding, packaging..."
              rows={3}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          <Button type="submit" className="w-full gap-2">
            <Send className="w-4 h-4" /> Submit RFQ
          </Button>
        </form>
      </div>
    </AppLayout>
  );
};

export default CreateRFQ;

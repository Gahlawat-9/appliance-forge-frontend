import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import StatusBadge from '@/components/StatusBadge';
import StatusTracker from '@/components/StatusTracker';
import { useRFQ } from '@/contexts/RFQContext';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Upload, Camera, Video, CheckCircle, Package, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ALL_STATUSES, ORDER_STATUS_CONFIG } from '@/types/manufacturing';

const LineManagerProduction = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { rfqs, updateStatus, updateRFQ, inventory, deductInventoryForProduction } = useRFQ();
  const rfq = rfqs.find((r) => r.id === id);
  const [note, setNote] = useState('');
  const [dailyQty, setDailyQty] = useState('');

  if (!rfq) {
    return <AppLayout><div className="text-center py-20 text-muted-foreground">Order not found</div></AppLayout>;
  }

  const docs = [
    { label: 'Blueprint', uploaded: rfq.blueprintUploaded },
    { label: 'BOM', uploaded: rfq.bomUploaded },
    { label: 'Work Instruction', uploaded: rfq.wiUploaded },
  ];

  const completedQty = rfq.completedQuantity || (rfq.dailyProduction?.reduce((s, d) => s + d.qty, 0) || 0);
  const wipQty = rfq.expectedQuantity - completedQty;

  // Check material availability
  const materialShortages = rfq.bom?.filter((bomItem) => {
    const invItem = inventory.find((i) => i.name === bomItem.materialName);
    if (!invItem) return true;
    return invItem.availableQuantity < bomItem.quantityPerUnit * rfq.expectedQuantity;
  }) || [];

  const handleUploadSample = (type: string) => {
    toast.success(`${type} uploaded successfully`);
  };

  const handleUpdateQty = () => {
    if (!dailyQty) return;
    const qty = parseInt(dailyQty);
    const entry = { date: new Date().toISOString().split('T')[0], qty };
    updateRFQ(rfq.id, {
      dailyProduction: [...(rfq.dailyProduction || []), entry],
      completedQuantity: (rfq.completedQuantity || 0) + qty,
    });
    setDailyQty('');
    toast.success('Daily quantity updated');
  };

  const handleStartProduction = () => {
    deductInventoryForProduction(rfq.id);
    toast.success('Production started — raw materials deducted from inventory');
  };

  const handleMarkReady = () => {
    if (rfq.status === 'sample_in_production') {
      updateStatus(rfq.id, 'sample_ready');
      toast.success('Sample marked as ready');
    } else if (rfq.status === 'in_production') {
      updateStatus(rfq.id, 'qc_check');
      toast.success('Order sent to QC');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-foreground">{rfq.productName}</h2>
              <StatusBadge status={rfq.status} />
            </div>
            <p className="text-sm text-muted-foreground mt-1">{rfq.id} • Qty: {rfq.expectedQuantity.toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            {rfq.status === 'in_production' && (
              <Button size="sm" variant="outline" onClick={handleStartProduction} className="gap-1">
                <Package className="w-3.5 h-3.5" /> Deduct Materials
              </Button>
            )}
            <Button size="sm" onClick={handleMarkReady} className="gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              {rfq.status === 'sample_in_production' ? 'Mark Sample Ready' : 'Send to QC'}
            </Button>
          </div>
        </div>

        <StatusTracker currentStatus={rfq.status} />

        {/* WIP Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-card p-4 border-l-4 border-l-primary">
            <p className="text-xs text-muted-foreground">Target</p>
            <p className="text-xl font-bold">{rfq.expectedQuantity.toLocaleString()}</p>
          </div>
          <div className="glass-card p-4 border-l-4 border-l-success">
            <p className="text-xs text-muted-foreground">Completed</p>
            <p className="text-xl font-bold text-success">{completedQty.toLocaleString()}</p>
          </div>
          <div className="glass-card p-4 border-l-4 border-l-warning">
            <p className="text-xs text-muted-foreground">Work in Progress</p>
            <p className="text-xl font-bold text-warning">{Math.max(0, wipQty).toLocaleString()}</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="glass-card p-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Production Progress</span>
            <span className="font-medium">{Math.min(100, Math.round((completedQty / rfq.expectedQuantity) * 100))}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div className="h-3 rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, (completedQty / rfq.expectedQuantity) * 100)}%` }} />
          </div>
        </div>

        {/* Material Shortages */}
        {materialShortages.length > 0 && (
          <div className="glass-card p-4 border-l-4 border-l-destructive">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <h3 className="text-sm font-semibold text-destructive">Material Shortages</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {materialShortages.map((item, i) => (
                <span key={i} className="px-2.5 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive">
                  {item.materialName}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Documents */}
          <div className="glass-card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Production Documents</h3>
            <div className="space-y-3">
              {docs.map((doc) => (
                <div key={doc.label} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{doc.label}</span>
                  </div>
                  {doc.uploaded ? (
                    <Button size="sm" variant="outline" className="h-7 text-xs">View</Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">Not available</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Upload */}
          <div className="glass-card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Upload Sample Evidence</h3>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => handleUploadSample('Sample images')} className="p-4 rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors text-center">
                <Camera className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Upload Photos</span>
              </button>
              <button onClick={() => handleUploadSample('Sample video')} className="p-4 rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-colors text-center">
                <Video className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Upload Video</span>
              </button>
            </div>
          </div>

          {/* BOM */}
          {rfq.bom && rfq.bom.length > 0 && (
            <div className="glass-card p-5 space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Bill of Materials</h3>
              <div className="space-y-2">
                {rfq.bom.map((item, i) => {
                  const invItem = inventory.find((inv) => inv.name === item.materialName);
                  const available = invItem?.availableQuantity || 0;
                  const required = item.quantityPerUnit * rfq.expectedQuantity;
                  const isShort = available < required;
                  return (
                    <div key={i} className={`flex justify-between text-sm p-2 rounded ${isShort ? 'bg-destructive/5' : 'bg-muted/50'}`}>
                      <span className="font-medium">{item.materialName}</span>
                      <span className={`text-xs ${isShort ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                        {available} / {required.toLocaleString()} {item.unit}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Daily Production */}
          <div className="glass-card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Daily Production Update</h3>
            <div className="flex gap-2">
              <input type="number" value={dailyQty} onChange={(e) => setDailyQty(e.target.value)} placeholder="Units produced today" className="flex-1 px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
              <Button size="sm" onClick={handleUpdateQty}>Update</Button>
            </div>
            {rfq.dailyProduction && rfq.dailyProduction.length > 0 && (
              <div className="space-y-2 mt-3">
                {rfq.dailyProduction.slice(-5).map((dp, i) => (
                  <div key={i} className="flex justify-between text-sm p-2 rounded bg-muted/50">
                    <span className="text-muted-foreground">{dp.date}</span>
                    <span className="font-medium">{dp.qty} units</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="glass-card p-5 space-y-4 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">Production Notes</h3>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add production notes, issues, observations..." rows={3} className="w-full px-3 py-2.5 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            <Button size="sm" variant="outline" onClick={() => { setNote(''); toast.success('Note saved'); }}>Save Note</Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default LineManagerProduction;

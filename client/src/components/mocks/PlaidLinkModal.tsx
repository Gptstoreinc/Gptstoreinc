import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { money } from '../../lib/fees';

interface Institution { id: string; name: string; color: string }
interface Account { accountId: string; name: string; subtype: string; mask: string; availableBalance: number }
export interface PlaidResult { plaidItemId: string; bankName: string; accountMask: string }

// Simulated Plaid Link. Mimics the hosted-widget stages (pick institution →
// credentials → account select) but everything is fake: any username/password
// is accepted and no real bank is ever contacted.
export default function PlaidLinkModal({
  applicationId,
  onLinked,
  onClose,
}: {
  applicationId: string;
  onLinked: (r: PlaidResult) => void;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<'pick' | 'login' | 'connecting' | 'accounts'>('pick');
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [selected, setSelected] = useState<Institution | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [result, setResult] = useState<{ plaidItemId: string; accounts: Account[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<{ institutions: Institution[] }>('/api/mock/plaid/institutions')
      .then((d) => setInstitutions(d.institutions))
      .catch(() => setError('Could not load institutions'));
  }, []);

  const connect = async () => {
    if (!selected || !username) return;
    setStage('connecting');
    setError(null);
    try {
      // Small delay to mimic the real Link handshake.
      const [res] = await Promise.all([
        api.post<{ plaidItemId: string; accounts: Account[] }>('/api/mock/plaid/connect', {
          applicationId,
          institutionId: selected.id,
          username,
        }),
        new Promise((r) => setTimeout(r, 1400)),
      ]);
      setResult(res);
      setStage('accounts');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Connection failed');
      setStage('login');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label="Link your bank">
      <div className="fc-card fc-rise flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden !bg-canvas">
        <div className="flex items-center justify-between border-b border-edge px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gold-gradient text-sm font-bold text-[#221602]">P</span>
            <span className="text-sm font-semibold">Plaid Link <span className="font-normal text-muted">(simulated)</span></span>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted transition hover:text-ink">✕</button>
        </div>

        <div className="overflow-y-auto p-6">
          {stage === 'pick' && (
            <>
              <h3 className="font-display text-lg font-semibold">Select your bank</h3>
              <p className="mt-1 text-sm text-muted">Your credentials go to the bank, never to Flash Cash. (In this demo, no credentials go anywhere.)</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {institutions.map((inst) => (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => { setSelected(inst); setStage('login'); }}
                    className="fc-card flex items-center gap-2.5 !rounded-xl p-3 text-left text-sm font-medium transition hover:border-accent/60"
                  >
                    <span className="h-8 w-8 shrink-0 rounded-lg" style={{ backgroundColor: inst.color }} aria-hidden />
                    {inst.name}
                  </button>
                ))}
              </div>
            </>
          )}

          {stage === 'login' && selected && (
            <>
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl" style={{ backgroundColor: selected.color }} aria-hidden />
                <div>
                  <h3 className="font-display text-lg font-semibold">{selected.name}</h3>
                  <p className="text-xs text-muted">Enter any username &amp; password — this is a simulation</p>
                </div>
              </div>
              <div className="mt-5 space-y-4">
                <div>
                  <label className="fc-label" htmlFor="plaid-user">Online banking username</label>
                  <input id="plaid-user" className="fc-input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="demo_user" />
                </div>
                <div>
                  <label className="fc-label" htmlFor="plaid-pass">Password</label>
                  <input id="plaid-pass" type="password" className="fc-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
                </div>
                {error && <p className="fc-error">{error}</p>}
                <div className="flex gap-3">
                  <button type="button" className="fc-btn-secondary flex-1" onClick={() => setStage('pick')}>Back</button>
                  <button type="button" className="fc-btn-primary flex-[2]" disabled={!username || !password} onClick={connect}>
                    Connect
                  </button>
                </div>
              </div>
            </>
          )}

          {stage === 'connecting' && (
            <div className="flex flex-col items-center py-10 text-center">
              <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-edge border-t-accent" aria-hidden />
              <p className="mt-4 font-medium">Connecting to {selected?.name}…</p>
              <p className="mt-1 text-sm text-muted">Exchanging a secure token (simulated)</p>
            </div>
          )}

          {stage === 'accounts' && result && (
            <>
              <h3 className="font-display text-lg font-semibold">Choose the account for your advance</h3>
              <div className="mt-4 space-y-3">
                {result.accounts.map((a) => (
                  <button
                    key={a.accountId}
                    type="button"
                    onClick={() => onLinked({ plaidItemId: result.plaidItemId, bankName: selected!.name, accountMask: a.mask })}
                    className="fc-card flex w-full items-center justify-between !rounded-xl p-4 text-left transition hover:border-accent/60"
                  >
                    <span>
                      <span className="block font-medium">{a.name}</span>
                      <span className="text-sm text-muted">••••{a.mask}</span>
                    </span>
                    <span className="text-sm font-semibold text-success">{money(a.availableBalance)}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

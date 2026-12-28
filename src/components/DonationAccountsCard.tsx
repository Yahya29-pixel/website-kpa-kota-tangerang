import { useState } from 'react';
import { Check, Copy, Landmark, MessageCircle, Smartphone } from 'lucide-react';
import type { PaymentAccount, PaymentInfo } from '../types.ts';
import { BsiLogo } from './BsiLogo.tsx';
import { MediaFrame } from './MediaFrame.tsx';
import { buildWhatsAppUrl } from '../lib/format.ts';

interface DonationAccountsCardProps {
  paymentInfo: PaymentInfo;
  variant?: 'default' | 'compact' | 'dark';
  programTitle?: string;
}

const DEFAULT_ADARA_ACCOUNTS: PaymentAccount[] = [
  {
    bankName: 'Bank Muamalat',
    accountNumber: '3090002717',
    accountHolder: 'Yayasan Adara Relief International',
  },
  {
    bankName: 'Bank Mandiri',
    accountNumber: '070-000-5658799',
    accountHolder: 'Yayasan Adara Relief International',
  },
  {
    bankName: 'BSI',
    accountNumber: '3092055120',
    accountHolder: 'Yayasan Adara Relief International',
  },
  {
    bankName: 'OVO / GoPay',
    accountNumber: '0877-8046-4183',
    accountHolder: 'Yayasan Adara Relief International',
  },
];

export function resolveDonationAccounts(paymentInfo: PaymentInfo): PaymentAccount[] {
  if (Array.isArray(paymentInfo.accounts) && paymentInfo.accounts.length > 0) {
    return paymentInfo.accounts;
  }
  if (paymentInfo.bankName && paymentInfo.accountNumber) {
    return [
      {
        bankName: paymentInfo.bankName,
        accountNumber: paymentInfo.accountNumber,
        accountHolder: paymentInfo.accountHolder || 'Yayasan Adara Relief International',
      },
    ];
  }
  return DEFAULT_ADARA_ACCOUNTS;
}

export function DonationAccountsCard({
  paymentInfo,
  variant = 'default',
  programTitle,
}: DonationAccountsCardProps) {
  const [copiedKey, setCopiedKey] = useState<string>('');
  const accounts = resolveDonationAccounts(paymentInfo);
  const confirmName = paymentInfo.confirmationName || 'Kanti';
  const confirmPhone = paymentInfo.confirmationWhatsapp || '+62 815-1328-1245';
  const accountHolder =
    accounts[0]?.accountHolder ||
    paymentInfo.accountHolder ||
    'Yayasan Adara Relief International';

  const handleCopy = (accountNumber: string, key: string) => {
    const cleaned = accountNumber.replace(/\s+/g, '');
    navigator.clipboard?.writeText(cleaned).catch(() => undefined);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? '' : curr));
    }, 1800);
  };

  const confirmMessage = programTitle
    ? `Assalamu'alaikum ${confirmName}, saya ingin konfirmasi donasi untuk program "${programTitle}" melalui rekening a.n. ${accountHolder}.`
    : `Assalamu'alaikum ${confirmName}, saya ingin konfirmasi donasi melalui rekening a.n. ${accountHolder}.`;
  const confirmUrl = buildWhatsAppUrl(confirmPhone, confirmMessage);

  if (variant === 'dark') {
    return (
      <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3">
        <div className="space-y-0.5">
          <p className="text-[11px] font-semibold tracking-wider text-[#00A39D] uppercase">
            Rekening Resmi Donasi Adara
          </p>
          <p className="text-xs font-semibold text-white">a.n. {accountHolder}</p>
        </div>

        <ul className="space-y-2">
          {accounts.map((acc) => {
            const key = `${acc.bankName}-${acc.accountNumber}`;
            const isCopied = copiedKey === key;
            return (
              <li
                key={key}
                className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-800 last:border-b-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-neutral-400">{acc.bankName}</p>
                  <p className="font-mono text-sm font-bold text-white tabular-nums break-all">
                    {acc.accountNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(acc.accountNumber, key)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-neutral-700 hover:border-[#F9C928] text-[11px] font-semibold text-neutral-300 hover:text-[#F9C928] cursor-pointer transition-colors shrink-0"
                  aria-label={`Salin nomor rekening ${acc.bankName}`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-[#009B50]" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <a
          href={confirmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-xs font-semibold transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>
            Konfirmasi: {confirmPhone} ({confirmName})
          </span>
        </a>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="p-4 sm:p-5 rounded-xl bg-white border border-neutral-200 space-y-3.5">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold tracking-widest uppercase text-[#009B50]">
            Rekening Resmi Donasi
          </p>
          <p className="text-sm font-bold text-[#171717]">a.n. {accountHolder}</p>
        </div>

        <ul className="space-y-2.5">
          {accounts.map((acc) => {
            const key = `${acc.bankName}-${acc.accountNumber}`;
            const isCopied = copiedKey === key;
            const isBsi = acc.bankName.toLowerCase().includes('bsi');
            const isWallet = /ovo|gopay/i.test(acc.bankName);
            return (
              <li
                key={key}
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-neutral-50 border border-neutral-200"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isBsi ? (
                    <BsiLogo className="shrink-0" />
                  ) : isWallet ? (
                    <span className="w-8 h-8 rounded-md bg-[#009B50]/10 text-[#009B50] inline-flex items-center justify-center shrink-0">
                      <Smartphone className="w-4 h-4" />
                    </span>
                  ) : (
                    <span className="w-8 h-8 rounded-md bg-neutral-200/80 text-[#171717] inline-flex items-center justify-center shrink-0">
                      <Landmark className="w-4 h-4" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-neutral-600">{acc.bankName}</p>
                    <p className="font-mono text-sm font-extrabold text-[#171717] tabular-nums break-all">
                      {acc.accountNumber}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(acc.accountNumber, key)}
                  className="px-2.5 py-1.5 rounded-md border border-neutral-300 hover:border-[#171717] bg-white text-[11px] font-semibold text-[#171717] inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-[#009B50]" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {paymentInfo.qrisImageUrl && (
          <MediaFrame
            src={paymentInfo.qrisImageUrl}
            alt="QRIS Resmi Donasi Adara Relief International"
            className="h-44 w-44 rounded-lg border border-neutral-200"
          />
        )}

        <a
          href={confirmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-xs font-semibold transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>
            Konfirmasi WA: {confirmPhone} ({confirmName})
          </span>
        </a>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-neutral-100 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
            Rekening Resmi Donasi · a.n. {accountHolder}
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-[#171717]">
            Salurkan Donasi Melalui Rekening Adara Relief International
          </h3>
        </div>
        <a
          href={confirmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2.5 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors w-fit shrink-0"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>
            Konfirmasi via WA · {confirmPhone} ({confirmName})
          </span>
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {accounts.map((acc) => {
          const key = `${acc.bankName}-${acc.accountNumber}`;
          const isCopied = copiedKey === key;
          const isBsi = acc.bankName.toLowerCase().includes('bsi');
          const isWallet = /ovo|gopay/i.test(acc.bankName);
          return (
            <div
              key={key}
              className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#171717]">{acc.bankName}</span>
                  {isBsi ? (
                    <BsiLogo />
                  ) : isWallet ? (
                    <Smartphone className="w-4 h-4 text-[#009B50] shrink-0" />
                  ) : (
                    <Landmark className="w-4 h-4 text-neutral-500 shrink-0" />
                  )}
                </div>
                <p className="font-mono text-base sm:text-lg font-extrabold text-[#171717] tabular-nums tracking-tight break-all">
                  {acc.accountNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(acc.accountNumber, key)}
                className="w-full px-3 py-2 rounded-md border border-neutral-300 hover:border-[#171717] bg-white text-xs font-semibold text-[#171717] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#009B50]" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Nomor</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {paymentInfo.instructions && (
        <p className="text-xs text-neutral-500 leading-relaxed">{paymentInfo.instructions}</p>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import {
  Check,
  X,
  ChevronDown,
  ChevronUp,
  Zap,
  Star,
  Shield,
  Building2,
  Phone,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

import { subscriptionPlans } from '../../data/mockData';
import { Button } from '../../components/ui/Button';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface MembershipPageProps {
  currentPlan: string;
  onNavigate: (path: string) => void;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type BillingInterval = 'month' | 'year';

// ---------------------------------------------------------------------------
// FAQ data
// ---------------------------------------------------------------------------

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Can I cancel my subscription at any time?',
    answer:
      'Yes. You can cancel your subscription at any time from your account settings. Your access will continue until the end of your current billing period, and you will not be charged again.',
  },
  {
    question: 'Is there a free trial available?',
    answer:
      'Absolutely. The Free Trial plan gives you access to 5 AI training sessions per month, basic EMT practice questions, limited progress tracking, and community forum access — with no credit card required.',
  },
  {
    question: 'What happens when I upgrade my plan?',
    answer:
      'When you upgrade, you gain immediate access to all features of your new plan. We prorate the remaining days in your billing cycle so you only pay the difference.',
  },
  {
    question: 'How does the annual discount work?',
    answer:
      'Choosing annual billing saves you 20% compared to paying month-to-month. The full annual amount is charged upfront and no further charges occur for 12 months.',
  },
  {
    question: 'Can I share my account with teammates?',
    answer:
      'Individual plans (Free, Basic, Professional) are for single users only. The Department plan supports up to 50 user accounts with centralized admin management. Contact us for larger groups.',
  },
  {
    question: 'What certification types are covered?',
    answer:
      'We cover Oral Board simulations, EMT, Paramedic, Firefighter I, and Firefighter II certification prep. The Professional and Department plans unlock all modules.',
  },
  {
    question: 'Is my payment information secure?',
    answer:
      'Yes. All payments are processed through industry-standard encrypted gateways. We do not store credit card details on our servers.',
  },
  {
    question: 'Do you offer refunds?',
    answer:
      'We offer a 7-day money-back guarantee on paid plans. If you are not satisfied within the first 7 days, contact our support team for a full refund.',
  },
];

// ---------------------------------------------------------------------------
// Plan icon map
// ---------------------------------------------------------------------------

function PlanIcon({ planId, className = 'w-5 h-5' }: { planId: string; className?: string }) {
  switch (planId) {
    case 'free':
      return <Zap className={className} />;
    case 'basic':
      return <Shield className={className} />;
    case 'pro':
      return <Star className={className} />;
    case 'enterprise':
      return <Building2 className={className} />;
    default:
      return <Zap className={className} />;
  }
}

// ---------------------------------------------------------------------------
// Subcomponent: Billing Toggle
// ---------------------------------------------------------------------------

interface BillingToggleProps {
  interval: BillingInterval;
  onChange: (interval: BillingInterval) => void;
}

function BillingToggle({ interval, onChange }: BillingToggleProps) {
  return (
    <div className="flex items-center justify-center gap-4">
      <button
        onClick={() => onChange('month')}
        className={`text-sm font-medium transition-colors duration-150 ${
          interval === 'month' ? 'text-white' : 'text-gray-500 hover:text-gray-300'
        }`}
      >
        Monthly
      </button>

      {/* Toggle pill */}
      <button
        onClick={() => onChange(interval === 'month' ? 'year' : 'month')}
        className="relative w-12 h-6 rounded-full bg-gray-800 border border-gray-700 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
        role="switch"
        aria-checked={interval === 'year'}
        aria-label="Toggle billing interval"
      >
        <span
          className={[
            'absolute top-0.5 w-5 h-5 rounded-full transition-all duration-200 shadow-sm',
            interval === 'year'
              ? 'left-6 bg-red-600'
              : 'left-0.5 bg-gray-500',
          ].join(' ')}
        />
      </button>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange('year')}
          className={`text-sm font-medium transition-colors duration-150 ${
            interval === 'year' ? 'text-white' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          Annual
        </button>
        {/* Discount badge */}
        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
          <Sparkles className="w-3 h-3" />
          Save 20%
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Subcomponent: Pricing Card
// ---------------------------------------------------------------------------

interface PricingCardProps {
  plan: (typeof subscriptionPlans)[number];
  billingInterval: BillingInterval;
  isCurrentPlan: boolean;
  onSelect: (planId: string) => void;
}

function PricingCard({ plan, billingInterval, isCurrentPlan, onSelect }: PricingCardProps) {
  const isHighlighted = plan.highlighted === true;
  const annualPrice = plan.price > 0 ? +(plan.price * 0.8).toFixed(2) : 0;
  const displayPrice = billingInterval === 'year' ? annualPrice : plan.price;
  const annualTotal = +(displayPrice * 12).toFixed(2);

  const planColorMap: Record<string, { icon: string; glow: string; border: string; gradient: string }> = {
    free: {
      icon: 'text-gray-400 bg-gray-800 border-gray-700',
      glow: '',
      border: 'border-gray-800',
      gradient: 'from-gray-900 via-gray-900 to-gray-950',
    },
    basic: {
      icon: 'text-sky-400 bg-sky-950/40 border-sky-800/50',
      glow: '',
      border: 'border-gray-800',
      gradient: 'from-gray-900 via-gray-900 to-gray-950',
    },
    pro: {
      icon: 'text-red-400 bg-red-950/40 border-red-800/50',
      glow: 'shadow-red-900/30',
      border: 'border-red-700/60',
      gradient: 'from-gray-900 via-red-950/10 to-gray-950',
    },
    enterprise: {
      icon: 'text-purple-400 bg-purple-950/40 border-purple-800/50',
      glow: '',
      border: 'border-gray-800',
      gradient: 'from-gray-900 via-gray-900 to-gray-950',
    },
  };

  const colors = planColorMap[plan.id] ?? planColorMap['free'];

  return (
    <div
      className={[
        'relative flex flex-col rounded-2xl border transition-all duration-300',
        'bg-gradient-to-b',
        colors.gradient,
        colors.border,
        isHighlighted
          ? `shadow-2xl ${colors.glow} scale-[1.02] hover:scale-[1.03]`
          : 'hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40 hover:border-gray-700',
      ].join(' ')}
    >
      {/* Most Popular badge */}
      {isHighlighted && (
        <div className="absolute -top-3.5 inset-x-0 flex justify-center">
          <span className="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg shadow-red-900/40 border border-red-500">
            <Star className="w-3 h-3" />
            Most Popular
          </span>
        </div>
      )}

      {/* Current plan badge */}
      {isCurrentPlan && (
        <div className="absolute -top-3.5 inset-x-0 flex justify-center">
          <span className="inline-flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg shadow-emerald-900/40 border border-emerald-500">
            <Check className="w-3 h-3" />
            Current Plan
          </span>
        </div>
      )}

      <div className="p-6 flex flex-col flex-1">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${colors.icon} shrink-0`}>
            <PlanIcon planId={plan.id} />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">{plan.name}</h3>
          </div>
        </div>

        {/* Price */}
        <div className="mb-5">
          {plan.price === 0 ? (
            <div className="flex items-end gap-1">
              <span className="text-4xl font-extrabold text-white tracking-tight">Free</span>
            </div>
          ) : (
            <>
              <div className="flex items-end gap-1">
                <span className="text-xs text-gray-500 self-start mt-2">$</span>
                <span className="text-4xl font-extrabold text-white tracking-tight leading-none">
                  {displayPrice.toFixed(2)}
                </span>
                <span className="text-sm text-gray-400 self-end mb-0.5">/mo</span>
              </div>
              {billingInterval === 'year' && (
                <p className="text-xs text-gray-500 mt-1">
                  Billed annually — <span className="text-emerald-400 font-semibold">${annualTotal}/yr</span>
                  <span className="ml-1.5 line-through text-gray-600">${(plan.price * 12).toFixed(2)}</span>
                </p>
              )}
              {billingInterval === 'month' && (
                <p className="text-xs text-gray-500 mt-1">Billed monthly</p>
              )}
            </>
          )}
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800/80 mb-5" />

        {/* Feature list */}
        <ul className="space-y-2.5 flex-1">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="text-sm text-gray-300">{feature}</span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <div className="mt-6">
          {isCurrentPlan ? (
            <div className="flex items-center justify-center gap-2 w-full h-10 rounded-lg border border-emerald-800/60 bg-emerald-950/30 text-emerald-400 text-sm font-semibold">
              <Check className="w-4 h-4" />
              Current Plan
            </div>
          ) : (
            <button
              onClick={() => onSelect(plan.id)}
              className={[
                'w-full h-10 rounded-lg font-semibold text-sm transition-all duration-150 flex items-center justify-center gap-2',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950',
                isHighlighted
                  ? 'bg-red-600 hover:bg-red-500 text-white border border-red-600 hover:border-red-500 shadow-lg shadow-red-900/30 hover:shadow-red-800/40'
                  : plan.price === 0
                    ? 'bg-gray-800 hover:bg-gray-700 text-gray-100 border border-gray-700 hover:border-gray-600'
                    : 'bg-transparent hover:bg-red-600/10 text-red-500 border border-red-600 hover:border-red-500',
              ].join(' ')}
            >
              {plan.price === 0 ? 'Get Started Free' : isHighlighted ? 'Get Professional' : `Choose ${plan.name}`}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Highlighted glow ring */}
      {isHighlighted && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          aria-hidden="true"
          style={{
            boxShadow: 'inset 0 0 0 1px rgba(220,38,38,0.5)',
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Subcomponent: FAQ Accordion
// ---------------------------------------------------------------------------

interface FaqAccordionProps {
  items: FaqItem[];
}

function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  function toggle(i: number) {
    setOpenIndex((prev) => (prev === i ? null : i));
  }

  return (
    <div className="space-y-2">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div
            key={i}
            className={[
              'rounded-xl border transition-colors duration-150',
              isOpen ? 'border-gray-700 bg-gray-900/70' : 'border-gray-800/80 bg-gray-900/40 hover:border-gray-700',
            ].join(' ')}
          >
            <button
              onClick={() => toggle(i)}
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 rounded-xl"
              aria-expanded={isOpen}
            >
              <span className="text-sm font-medium text-gray-200">{item.question}</span>
              {isOpen ? (
                <ChevronUp className="w-4 h-4 text-red-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" />
              )}
            </button>
            {isOpen && (
              <div className="px-5 pb-4">
                <p className="text-sm text-gray-400 leading-relaxed">{item.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Subcomponent: Enterprise CTA Banner
// ---------------------------------------------------------------------------

interface EnterpriseBannerProps {
  onNavigate: (path: string) => void;
}

function EnterpriseBanner({ onNavigate }: EnterpriseBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-red-950/15 p-6 md:p-8">
      {/* Background accents */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-red-600/8 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-40 h-28 rounded-full bg-red-800/6 blur-2xl" />
      </div>

      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-600/15 border border-red-900/40 flex items-center justify-center text-red-500 shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Enterprise & Department Plans</h3>
            <p className="text-sm text-gray-400 mt-1 max-w-lg">
              Need a custom solution for your department or agency? We offer tailored pricing, custom protocol uploads, dedicated onboarding, and multi-agency management — all on a single dashboard.
            </p>
            <div className="flex flex-wrap gap-3 mt-3">
              {['Custom user limits', 'Protocol integration', 'Dedicated support', 'SLA guarantees'].map((f) => (
                <span
                  key={f}
                  className="inline-flex items-center gap-1.5 text-xs text-gray-300 bg-gray-800/60 border border-gray-700/60 px-2.5 py-1 rounded-full"
                >
                  <Check className="w-3 h-3 text-emerald-400" />
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          <Button
            variant="primary"
            size="lg"
            onClick={() => onNavigate('/contact')}
            icon={<Phone className="w-4 h-4" />}
          >
            Contact Sales
          </Button>
          <p className="text-xs text-center text-gray-600">No commitment required</p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main MembershipPage
// ---------------------------------------------------------------------------

export function MembershipPage({ currentPlan, onNavigate }: MembershipPageProps) {
  const [billingInterval, setBillingInterval] = useState<BillingInterval>('month');

  function handleSelectPlan(planId: string) {
    if (planId === currentPlan) return;
    onNavigate(`/checkout/${planId}/${billingInterval}`);
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">

        {/* ---- Header ---- */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full bg-red-950/60 text-red-400 border border-red-800/60 mb-1">
            <Sparkles className="w-3 h-3" />
            First Responder Academy
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Choose Your Plan
          </h1>
          <p className="text-base text-gray-400 max-w-xl mx-auto leading-relaxed">
            Unlock AI-powered training for every certification path. Start free, upgrade when ready.
          </p>

          {/* Billing toggle */}
          <div className="pt-2">
            <BillingToggle interval={billingInterval} onChange={setBillingInterval} />
          </div>
        </div>

        {/* ---- Pricing Cards ---- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 pt-4">
          {subscriptionPlans.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              billingInterval={billingInterval}
              isCurrentPlan={currentPlan === plan.id}
              onSelect={handleSelectPlan}
            />
          ))}
        </div>

        {/* ---- Feature comparison note ---- */}
        <div className="flex items-center justify-center gap-6 flex-wrap text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            7-day money-back guarantee
          </div>
          <div className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            Cancel any time
          </div>
          <div className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            No hidden fees
          </div>
          <div className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            Secure payments
          </div>
        </div>

        {/* ---- FAQ Section ---- */}
        <div>
          <div className="text-center mb-7">
            <h2 className="text-xl md:text-2xl font-bold text-white">Frequently Asked Questions</h2>
            <p className="text-sm text-gray-400 mt-1">Everything you need to know about our plans and billing.</p>
          </div>
          <div className="max-w-3xl mx-auto">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
          <p className="text-center text-sm text-gray-500 mt-5">
            Still have questions?{' '}
            <button
              onClick={() => onNavigate('/contact')}
              className="text-red-400 hover:text-red-300 transition-colors duration-150 underline underline-offset-2"
            >
              Contact our support team
            </button>
          </p>
        </div>

        {/* ---- Enterprise CTA ---- */}
        <EnterpriseBanner onNavigate={onNavigate} />

      </div>
    </div>
  );
}

export default MembershipPage;

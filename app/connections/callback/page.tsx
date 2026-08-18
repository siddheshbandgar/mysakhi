'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';
import { Mark } from '@/components/mark';
import { ThemePicker } from '@/components/chat/theme-picker';
import { notifyConnectionComplete } from '@/lib/connection-events';
import { appDisplayName } from '@/lib/tool-display';

function ConnectionCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const status = searchParams.get('status');
  const toolkit = searchParams.get('toolkit');
  const success = status === 'success';
  const appName = toolkit ? appDisplayName(toolkit) : 'App';

  useEffect(() => {
    if (!success) return;

    notifyConnectionComplete(toolkit);

    const timer = window.setTimeout(() => {
      if (window.opener && !window.opener.closed) {
        window.opener.focus();
        window.close();
        return;
      }
      router.replace('/chat');
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [success, toolkit, router]);

  const continueToChat = () => {
    if (window.opener && !window.opener.closed) {
      window.opener.focus();
      window.close();
      return;
    }
    router.replace('/chat');
  };

  return (
    <div className="relative isolate flex h-dvh flex-col items-center justify-center overflow-hidden bg-canvas px-6">
      <div className="atmosphere" aria-hidden="true" />
      <div className="absolute right-4 top-4 z-10">
        <ThemePicker />
      </div>

      <div className="relative z-10 w-full max-w-[400px] text-center">
        <Mark className="mx-auto h-9 w-9 text-fg" />

        {success ? (
          <>
            <h1 className="mt-8 font-display text-[2rem] font-medium tracking-[-0.03em] text-fg">
              {appName} connected
            </h1>
            <p className="mt-3 text-lg leading-7 text-fg-muted">
              You&apos;re all set. Head back to chat and pick up where you left
              off.
            </p>
            <button
              type="button"
              onClick={continueToChat}
              className="mt-8 flex w-full items-center justify-center rounded-[10px] bg-solid px-4 py-3.5 text-[15px] font-semibold text-on-solid shadow-[var(--shadow-btn)] transition-colors hover:bg-solid-hover"
            >
              Continue
            </button>
            <p className="mt-4 text-sm text-fg-subtle">
              Redirecting you back to chat…
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-8 font-display text-[2rem] font-medium tracking-[-0.03em] text-fg">
              Connection didn&apos;t finish
            </h1>
            <p className="mt-3 text-lg leading-7 text-fg-muted">
              Something went wrong while connecting
              {toolkit ? ` ${appName}` : ' the app'}. You can try again from
              Connections in chat.
            </p>
            <Link
              href="/chat"
              className="mt-8 flex w-full items-center justify-center rounded-[10px] bg-solid px-4 py-3.5 text-[15px] font-semibold text-on-solid shadow-[var(--shadow-btn)] transition-colors hover:bg-solid-hover"
            >
              Continue
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function ConnectionCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center bg-canvas">
          <Mark className="h-8 w-8 text-fg-subtle" />
        </div>
      }
    >
      <ConnectionCallbackContent />
    </Suspense>
  );
}

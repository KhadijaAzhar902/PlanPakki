"use client";

import { unstable_rethrow } from "next/navigation";
import {
  type SubmitEvent,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import type { Errors } from "@/lib/validate";

const OFFLINE = "There is no connection right now. Your answers are still here, so try again.";

/**
 * Like useActionState, but what people typed stays in the form when the server finds a problem or
 * cannot be reached. React would otherwise reset the form after every answer. Without JavaScript
 * the plain action still works.
 */
export function useKeepForm<State extends { errors: Errors }>(
  action: (state: State, form: FormData) => Promise<State>,
  initial: State,
) {
  const [first, formAction] = useActionState<State, FormData>(
    action as (state: Awaited<State>, form: FormData) => Promise<State>,
    initial as Awaited<State>,
  );
  const [state, setState] = useState<State>(first);
  const [pending, startSending] = useTransition();
  const ref = useRef<HTMLFormElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once for every answer
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    startSending(async () => {
      try {
        const next = await action(state, form);
        startTransition(() => setState(next));
      } catch (error) {
        // Next.js uses errors to move to another page, and those have to get through
        unstable_rethrow(error);
        startTransition(() => setState({ ...state, errors: { form: OFFLINE } }));
      }
    });
  }

  return { state, pending, form: { ref, action: formAction, onSubmit, noValidate: true } };
}

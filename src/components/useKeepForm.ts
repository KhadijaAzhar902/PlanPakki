"use client";

import { type SubmitEvent, startTransition, useActionState, useEffect, useRef } from "react";

/**
 * Like useActionState, but what people typed stays in the form when the server finds a problem.
 * React would otherwise reset the form after every answer. Without JavaScript the plain action
 * still works.
 */
export function useKeepForm<State>(
  action: (state: Awaited<State>, form: FormData) => State | Promise<State>,
  initial: Awaited<State>,
) {
  const [state, formAction, pending] = useActionState(action, initial);
  const ref = useRef<HTMLFormElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once for every answer
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("[aria-invalid=true], [data-error]")?.focus();
  }, [state]);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    startTransition(() => formAction(form));
  }

  return { state, pending, form: { ref, action: formAction, onSubmit, noValidate: true } };
}

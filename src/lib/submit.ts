import { startTransition } from "react";

/**
 * onSubmit handler that dispatches a form action WITHOUT React 19's automatic
 * form reset, so typed values survive a validation error. Includes the clicked
 * submit button's name/value, like a native submission.
 */
export function keepValues(dispatch: (form: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const form = new FormData(e.currentTarget, submitter);
    startTransition(() => dispatch(form));
  };
}

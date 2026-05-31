'use client'

import { useFormStatus } from 'react-dom'

interface SubmitButtonProps {
  label?: string
  pendingLabel?: string
  className?: string
}

export default function SubmitButton({
  label = 'Submit',
  pendingLabel = 'Saving…',
  className = '',
}: SubmitButtonProps) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className={`submit-btn ${className}`}
      aria-busy={pending}
    >
      {pending ? (
        <>
          <span className="spinner" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : (
        label
      )}
    </button>
  )
}

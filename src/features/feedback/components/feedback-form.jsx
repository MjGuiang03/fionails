"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { FEEDBACK_MAX_LENGTH } from "@/config/constants";
import { api } from "@/lib/api-client";
import { validateFeedbackInput } from "../feedback.validation";

const WORDS = ["", "Not happy", "Could be better", "Okay", "Happy", "Love it"];

export function Stars({ rating, size = "size-5" }) {
  return (
    <span className="inline-flex gap-0.5 text-[#e0a030]" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 20 20" className={size} aria-hidden="true">
          <path
            d="M10 2.2l2.4 5 5.4.6-4 3.7 1.1 5.4L10 14.2l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"
            fill={n <= rating ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

// Star rating plus an optional comment for one finished booking (identified by its private token).
export function FeedbackForm({ token, onSent }) {
  const groupName = useId();
  const commentId = useId();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const { errors: found } = validateFeedbackInput({ rating, comment });
    if (Object.keys(found).length) return setErrors(found);
    setSending(true);
    try {
      const { booking } = await api(`/api/my-bookings/${token}/feedback`, { method: "POST", body: { rating, comment } });
      onSent?.(booking);
    } catch (err) {
      setErrors(Object.keys(err.fields).length ? err.fields : { form: err.message });
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <fieldset>
        <legend className="text-[15px] font-semibold">How were your nails?</legend>
        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-full p-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose">
              <input
                type="radio"
                name={groupName}
                value={n}
                checked={rating === n}
                onChange={() => {
                  setRating(n);
                  setErrors((prev) => ({ ...prev, rating: undefined }));
                }}
                className="sr-only"
              />
              <span className="sr-only">
                {n} star{n > 1 ? "s" : ""}, {WORDS[n]}
              </span>
              <svg viewBox="0 0 20 20" className={`size-9 ${n <= rating ? "text-[#e0a030]" : "text-line"}`} aria-hidden="true">
                <path
                  d="M10 2.2l2.4 5 5.4.6-4 3.7 1.1 5.4L10 14.2l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"
                  fill={n <= rating ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
            </label>
          ))}
          <span className="ml-2 text-[15px] text-muted" aria-hidden="true">
            {WORDS[rating]}
          </span>
        </div>
        {errors.rating && <p className="mt-1 text-[14px] text-[#b3261e]">{errors.rating}</p>}
      </fieldset>

      <div>
        <label htmlFor={commentId} className="text-[15px] font-semibold">
          Anything to share? <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id={commentId}
          value={comment}
          maxLength={FEEDBACK_MAX_LENGTH}
          rows={3}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What you loved, or what we can do better"
          className="mt-1.5 block w-full resize-y rounded-xl px-4 py-2.5 text-[16px] ring-1 ring-inset ring-line focus:outline-none focus:ring-2 focus:ring-rose"
        />
      </div>

      {errors.form && <p className="text-[14px] text-[#b3261e]">{errors.form}</p>}
      <Button type="submit" disabled={sending}>
        {sending ? "Sending…" : "Send feedback"}
      </Button>
    </form>
  );
}

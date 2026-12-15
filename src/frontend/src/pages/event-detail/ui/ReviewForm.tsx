import type { SubmitEvent } from "react";
import { Select } from "../../../shared/ui/atoms/Select";
import { Button } from "../../../shared/ui/atoms/Button";
import { Field } from "../../../shared/ui/molecules/Field";
import { inputClass } from "../../../shared/ui/styles";

export function ReviewForm(
    { rating, comment, onRatingChange, onCommentChange, onSubmit }: {
        rating: string;
        comment: string;
        onRatingChange: (rating: string) => void;
        onCommentChange: (comment: string) => void;
        onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
    },
) {
    return (
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
            <Field label="Your rating">
                <Select
                    value={rating}
                    onChange={(event) => onRatingChange(event.target.value)}
                >
                    <option value="5">5 stars</option>
                    <option value="4">4 stars</option>
                    <option value="3">3 stars</option>
                    <option value="2">2 stars</option>
                    <option value="1">1 star</option>
                </Select>
            </Field>
            <Field label="Comment">
                <textarea
                    required
                    value={comment}
                    onChange={(event) => onCommentChange(event.target.value)}
                    className={`${inputClass} min-h-24`}
                />
            </Field>
            <Button variant="primary">Post Review</Button>
        </form>
    );
}

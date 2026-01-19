import { useState, useEffect } from 'react';

interface StarRatingProps {
    rating: number | null;
    onRatingChange: (rating: number) => void;
}

const StarRating = ({ rating, onRatingChange }: StarRatingProps) => {
    const [hoverRating, setHoverRating] = useState<number | null>(null);

    // Reset hover state when rating changes (new question)
    useEffect(() => {
        setHoverRating(null);
    }, [rating]);

    const displayRating = hoverRating !== null ? hoverRating : rating;

    // Handle touch end to clear hover state on mobile
    const handleTouchEnd = () => {
        // Small delay to allow click to register first
        setTimeout(() => {
            setHoverRating(null);
        }, 50);
    };

    return (
        <div
            className="flex justify-center gap-3 md:gap-4"
            onTouchEnd={handleTouchEnd}
        >
            {[1, 2, 3, 4, 5].map((star) => {
                const isActive = displayRating !== null && star <= displayRating;
                const isSelected = rating !== null && star <= rating;

                return (
                    <button
                        key={star}
                        onClick={() => onRatingChange(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        onTouchStart={() => setHoverRating(star)}
                        className={`relative transition-transform duration-200 touch-manipulation ${isSelected ? 'scale-110' : 'hover:scale-110 active:scale-95'
                            }`}
                        aria-label={`Rate ${star} stars`}
                    >
                        <svg
                            className={`w-12 h-12 md:w-14 md:h-14 transition-all duration-200 ${isActive
                                ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                                : 'text-gray-300 hover:text-amber-200'
                                }`}
                            fill={isActive ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            strokeWidth={isActive ? 0 : 1}
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                            />
                        </svg>
                    </button>
                );
            })}
        </div>
    );
};

export default StarRating;

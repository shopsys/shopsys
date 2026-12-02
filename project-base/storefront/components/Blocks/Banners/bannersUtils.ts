type CarouselState = {
    sliderPosition: number;
    previousPosition: number;
    slideDirection: 'PREV' | 'NEXT';
};

type CarouselAction = { type: 'PREV' | 'NEXT'; numItems: number } | { type: 'MOVE_TO'; slideToMoveTo: number };

export const bannersReducer = (state: CarouselState, action: CarouselAction): CarouselState => {
    const current = state.sliderPosition;
    const target =
        action.type === 'MOVE_TO'
            ? action.slideToMoveTo
            : (current + (action.type === 'NEXT' ? 1 : -1) + action.numItems) % action.numItems;

    if (target === current) {
        return state;
    }

    return {
        previousPosition: current,
        sliderPosition: target,
        slideDirection: action.type === 'MOVE_TO' ? (target > current ? 'NEXT' : 'PREV') : action.type,
    };
};

// Keep the outgoing and incoming banners adjacent, including jumps over several pages.
export const getBannerOrderCSSProperty = (index: number, state: CarouselState) => {
    const movingForward = state.slideDirection === 'NEXT';
    if (index === state.sliderPosition) {
        return movingForward ? 1 : 0;
    }
    if (index === state.previousPosition) {
        return movingForward ? 0 : 1;
    }

    return 2;
};

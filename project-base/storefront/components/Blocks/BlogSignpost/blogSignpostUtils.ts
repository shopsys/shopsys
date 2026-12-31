// the prefix keeps the ids unique when a page renders the signpost twice (in the sidebar and below the article)
export const getBlogSignpostPanelId = (idPrefix: string, uuid: string) => `${idPrefix}-panel-${uuid}`;

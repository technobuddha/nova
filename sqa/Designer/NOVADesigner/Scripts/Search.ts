namespace Search
{
	export interface SearchResult
	{
		Limit:					number;
		Skip:					number;
		Total:					number;
	}

	export interface AudioSearchResult extends SearchResult
	{
		AudioPrompts:			NumberDictionary<AudioPrompts.AudioPrompt>;
		BoundAudioPrompt:		AudioPrompts.AudioPrompt;
	}

	export interface ImageSearchResult extends SearchResult
	{
		Images:					Array<Images.Image>;
	}
}

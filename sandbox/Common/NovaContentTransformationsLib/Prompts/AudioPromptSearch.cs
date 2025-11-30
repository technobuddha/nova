using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts;
using Eliza.Nova.Common.ApplicationContent.Objects.Search;
using Eliza.Nova.Common.NovaDataAccess.AudioPrompts;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Prompts
{
    /// <summary>
    /// Class AudioPromptSearch
    /// </summary>
    public static class AudioPromptSearch
	{
		public static AudioSearchResult	Match
		(
			string			searchBoundAudioPrompt	= null,
			string			searchPromptText		= null,
			SearchType		searchType				= SearchType.FullText,
			string			searchLanguage			= null,
			string			searchGender			= null,
			string			searchVoiceTalent		= null,
			string			searchTags				= null,
			string			searchNotes				= null,
			DateRange		searchDateRecorded		= null,
			TimeRange		searchDuration			= null,
			bool?			searchDeprecated		= null,
			int				limit					= 10,
			int				skip					= 0
		)
		{
			searchPromptText			= string.IsNullOrWhiteSpace(searchPromptText)	? null : searchPromptText.SuperTrim();
			searchLanguage				= string.IsNullOrWhiteSpace(searchLanguage)		? null : searchLanguage.SuperTrim();
			searchGender				= string.IsNullOrWhiteSpace(searchGender)		? null : searchGender.SuperTrim();
			searchVoiceTalent			= string.IsNullOrWhiteSpace(searchVoiceTalent)	? null : searchVoiceTalent.SuperTrim();
			searchTags					= string.IsNullOrWhiteSpace(searchTags		)	? null : searchTags.SuperTrim();
			searchNotes					= string.IsNullOrWhiteSpace(searchNotes		)	? null : searchNotes.SuperTrim();
			List<string>	tagsList	= searchTags == null ? null : (string.IsNullOrWhiteSpace(searchTags) ? new List<string>() : new List<string>(searchTags.Split(' ')));

			AudioSearchResult					AudioSearchResult	= new AudioSearchResult();
			IDictionary<double, AudioPrompt>		searchRankings	= new SortedDictionary<double, AudioPrompt>();

			foreach(KeyValuePair<string, AudioPrompt> kvp in AudioPromptDataAccess.GetAll())
			{
				string		key		= kvp.Key;
				AudioPrompt	prompt	= kvp.Value;

				prompt.Selected = (searchBoundAudioPrompt != null && key == searchBoundAudioPrompt);
				double ranking  = 1.0;
				if(searchPromptText != null)
				{
					if(prompt.PromptText == null) continue;

					if(searchType == SearchType.FullText)
					{
						if((ranking = prompt.PromptText.SuperTrim().LevenshteinDistance(searchPromptText)) < .80)
							continue;
					}
					else
					if(searchType == SearchType.BeginsWith)
					{
						if(prompt.PromptText.SuperTrim().StartsWith(searchPromptText))
							ranking = prompt.PromptText.SuperTrim().LevenshteinDistance(searchPromptText);
						else
							continue;
					}
					else
					if(searchType == SearchType.EndsWith)
					{
						if(prompt.PromptText.SuperTrim().EndsWith(searchPromptText))
							ranking = prompt.PromptText.SuperTrim().LevenshteinDistance(searchPromptText);
						else
							continue;
					}
					else
					if(searchType == SearchType.Contains)
					{
						if(prompt.PromptText.SuperTrim().Contains(searchPromptText))
							ranking = prompt.PromptText.SuperTrim().LevenshteinDistance(searchPromptText);
						else
							continue;
					}
					else
						continue;
				}
				if(searchDeprecated.HasValue && prompt.Deprecated != searchDeprecated)										continue;	//ranking -= 0.5;
				if(searchLanguage != null)
					if(prompt.Language == null		|| prompt.Language.SuperTrim() != searchLanguage)						continue;	//ranking -= 0.4;
				if(searchGender != null)
					if(prompt.Gender == null		|| prompt.Gender.SuperTrim() != searchGender)							continue;	//ranking -= 0.3;
				if(searchVoiceTalent != null)
					if(prompt.VoiceTalent == null	|| prompt.VoiceTalent.SuperTrim() != searchVoiceTalent)					continue;	//ranking -= 0.2;
				if(tagsList != null)
				{
					if(string.IsNullOrWhiteSpace(prompt.Tags))
					{
						if(tagsList.Count > 0) ranking = 0.0;
					}
					else
					{
						List<string>	tags	= new List<string>(prompt.Tags.SuperTrim().Split(' '));
						foreach(string tag in tagsList)
						{
							if(!tags.Contains(tag.ToLower()))		{ ranking -= 0.25 / tagsList.Count;	}
						}
						foreach(string tag in tags)
						{
							if(!tagsList.Contains(tag.ToLower()))	{ ranking -= 0.25 / tags.Count;		}
						}
					}
				}

				if(searchNotes != null)
				{
					if(prompt.Notes == null)
					{
						if(searchNotes != string.Empty)																		continue;
					}
					else
					{
						ranking *= prompt.Notes.SuperTrim().LevenshteinDistance(searchNotes);
					}
				}
				if(searchDateRecorded != null && searchDateRecorded.HasValue)
					if(!searchDateRecorded.IsInRange(prompt.DateRecorded))													continue;
				if(searchDuration != null && searchDuration.HasValue)
					if(!searchDuration.IsInRange(prompt.Duration))															continue;


				double	rankLimit	= searchType == SearchType.FullText ? 0.6 : 0.0;
				if(ranking > rankLimit || prompt.Selected)
				{
					while(searchRankings.ContainsKey(ranking)) ranking += 0.000000001;
					{
						searchRankings.Add(ranking, prompt);
					}
				}
			}

			AudioSearchResult.Total	= searchRankings.Count;
			AudioSearchResult.Limit	= limit;
			AudioSearchResult.Skip	= skip;

			IList<double> keys = new List<double>(searchRankings.Keys);
			foreach(double key in keys.FastReverse())
			{
				if(skip-- <= 0)
				{
					if(limit-- <= 0) break;
					AudioPrompt	prompt	= searchRankings[key];
					AudioSearchResult.AudioPrompts.Add(key, prompt);
				}
			}
			return AudioSearchResult;
		}

		/// <summary>
		/// Find the exact match for a prompt
		/// </summary>
		/// <param name="searchPromptText">The prompt text.</param>
		/// <param name="searchLanguage">The voiceTalent.</param>
		/// <param name="searchGender">The search voiceTalent.</param>
		/// <param name="searchVoiceTalent">The voice talent.</param>
		/// <param name="searchTags">The tags.</param>
		/// <returns>Prompt.</returns>
		public static AudioPrompt	ExactMatch
		(
			string			searchPromptText		= null,
			string			searchLanguage			= null,
			string			searchGender			= null,
			string			searchVoiceTalent		= null,
			string			searchTags				= null
		)
		{
			if(searchPromptText == null || searchLanguage == null || searchGender == null || searchVoiceTalent == null)
				return null;

            searchPromptText = searchPromptText.CorrectMSWord().SuperTrim();// searchPromptText.SuperTrim();
			searchLanguage				= searchLanguage.SuperTrim();
			searchGender				= searchGender.SuperTrim();
			searchVoiceTalent			= searchVoiceTalent.SuperTrim();
			List<string>	tagsList	= string.IsNullOrWhiteSpace(searchTags) ? null : new List<string>(searchTags.SuperTrim().Split(' '));

            foreach (KeyValuePair<string, AudioPrompt> kvp in AudioPromptDataAccess.GetAll())
			{
				string		key		= kvp.Key;
				AudioPrompt	prompt	= kvp.Value;

				if(prompt.Deprecated)																						continue;

				if(prompt.Language.SuperTrim() != searchLanguage)															continue;
				if(prompt.Gender.SuperTrim() != searchGender)																continue;
				if(prompt.VoiceTalent.SuperTrim() != searchVoiceTalent)														continue;
				if(tagsList == null && !string.IsNullOrWhiteSpace(prompt.Tags))												continue;
				if(tagsList != null)
				{
					if(string.IsNullOrWhiteSpace(prompt.Tags))																continue;

					List<string>	tags	= new List<string>(prompt.Tags.SuperTrim().Split(' '));
					bool tagMatch	= true;
					foreach(string tag in tagsList)
					{
						if(!tags.Contains(tag.ToLower()))	{ tagMatch = false; break; }
					}
					if(!tagMatch)																							continue;
				}
                    
                if (prompt.PromptText.CorrectMSWord().SuperTrim() != searchPromptText)										continue;

				return prompt;
			}

			return null;
		}

		/// <summary>
		/// Search for the one best matching prompt
		/// </summary>
		/// <param name="searchPromptText">The prompt text.</param>
		/// <param name="searchLanguage">The voiceTalent.</param>
		/// <param name="searchGender">The search voiceTalent.</param>
		/// <param name="searchVoiceTalent">The voice talent.</param>
		/// <param name="searchTags">The tags.</param>
		/// <param name="searchNotes">The notes.</param>
		/// <param name="searchDateRecorded">The date recorded.</param>
		/// <param name="searchDuration">The prompt duration.</param>
		/// <param name="searchDeprecated">if set to <c>true</c> include deprecated.</param>
		/// <returns>Prompt.</returns>
		public static AudioPrompt	BestMatch
		(
			string			searchPromptText		= null,
			string			searchLanguage			= null,
			string			searchGender			= null,
			string			searchVoiceTalent		= null,
			string			searchTags				= null,
			string			searchNotes				= null,
			DateRange		searchDateRecorded		= null,
			TimeRange		searchDuration			= null,
			bool			searchDeprecated		= false
		)
		{
			searchPromptText			= string.IsNullOrWhiteSpace(searchPromptText)	? null : searchPromptText.SuperTrim();
			searchLanguage				= string.IsNullOrWhiteSpace(searchLanguage)		? null : searchLanguage.SuperTrim();
			searchGender				= string.IsNullOrWhiteSpace(searchGender)		? null : searchGender.SuperTrim();
			searchVoiceTalent			= string.IsNullOrWhiteSpace(searchVoiceTalent)	? null : searchVoiceTalent.SuperTrim();
			searchTags					= string.IsNullOrWhiteSpace(searchTags		)	? null : searchTags.SuperTrim();
			searchNotes					= string.IsNullOrWhiteSpace(searchNotes		)	? null : searchNotes.SuperTrim();
			List<string>	tagsList	= searchTags == null ? null : new List<string>(searchTags.Split(' '));

			double			bestRanking	= 0.0;
			AudioPrompt			bestPrompt	= null;

			foreach(KeyValuePair<string, AudioPrompt> kvp in AudioPromptDataAccess.GetAll())
			{
				string		key		= kvp.Key;
				AudioPrompt	prompt	= kvp.Value;

				double ranking = 1.0;
				if(prompt.Deprecated && !searchDeprecated)																	continue;
				if(searchLanguage != null)
					if(prompt.Language == null		|| prompt.Language.SuperTrim() != searchLanguage)						continue;
				if(searchGender != null)
					if(prompt.Gender == null		|| prompt.Gender.SuperTrim() != searchGender)							continue;
				if(searchVoiceTalent != null)
					if(prompt.VoiceTalent == null	|| prompt.VoiceTalent.SuperTrim() != searchVoiceTalent)					continue;
				if(tagsList == null && !string.IsNullOrWhiteSpace(prompt.Tags))												continue;
				if(tagsList != null)
				{
					if(string.IsNullOrWhiteSpace(prompt.Tags))																continue;

					List<string>	tags	= new List<string>(prompt.Tags.SuperTrim().Split(' '));
					bool tagMatch	= true;
					foreach(string tag in tagsList)
					{
						if(!tags.Contains(tag.ToLower()))	{ tagMatch = false; break; }
					}
					if(!tagMatch)																							continue;
				}

				if(searchNotes != null)
					if(prompt.Notes == null			|| prompt.Notes.SuperTrim().Contains(searchNotes))						continue;
				if(searchDateRecorded != null && searchDateRecorded.HasValue)
					if(!searchDateRecorded.IsInRange(prompt.DateRecorded))													continue;
				if(searchDuration != null && searchDuration.HasValue)
					if(!searchDuration.IsInRange(prompt.Duration))															continue;
				if(searchPromptText != null)
				{
					ranking = prompt.PromptText == null ? 0 : prompt.PromptText.SuperTrim().LevenshteinDistance(searchPromptText);
				}

				if(ranking > bestRanking && ranking > .80)
				{
					bestPrompt	= prompt;
					bestRanking	= ranking;
				}
			}

			return bestPrompt;
		}

		public static AudioSearchResult	Search
		(
			string			searchBoundAudioPrompt,
			string			searchPromptText,
			string			searchVoiceTalent,
			string			searchLanguage,
			string			searchGender,
			List<string>	searchTags,
			int				limit					= 10,
			int				skip					= 0
		)
		{
			AudioSearchResult							AudioSearchResult	= new AudioSearchResult();
			IDictionary<double, AudioPrompt>		searchRankings	= new SortedDictionary<double, AudioPrompt>();

			searchPromptText	= searchPromptText.SuperTrim();
			searchVoiceTalent	= searchVoiceTalent.SuperTrim();
			searchLanguage		= searchLanguage.SuperTrim();
			searchGender		= searchGender.SuperTrim();

			for(int i = 0; i < searchTags.Count; ++i)
				searchTags[i] = searchTags[i].SuperTrim();

			foreach(KeyValuePair<string, AudioPrompt> kvp in AudioPromptDataAccess.GetAll())
			{
				string		key		= kvp.Key;
				AudioPrompt	prompt	= kvp.Value;

				if(prompt.PromptText == null || prompt.Deprecated) continue;

				double ranking  = 0.00;
//                ranking += prompt.PromptText.SuperTrim().LevenshteinDistance(searchPromptText) * 0.7000;
  //              ranking += prompt.VoiceTalent.SuperTrim() == searchVoiceTalent ? 0.0750 : 0.0000;
				ranking += prompt.PromptText.SuperTrim().LevenshteinDistance(searchPromptText)	* 0.6250;
				ranking += prompt.VoiceTalent.SuperTrim()	== searchVoiceTalent				? 0.1500 : 0.0000;
				ranking += prompt.Language.SuperTrim()		== searchLanguage					? 0.0500 : 0.0000;
				ranking += prompt.Gender.SuperTrim()		== searchGender						? 0.0250 : 0.0000;

				List<string>	promptTags	=	string.IsNullOrWhiteSpace(prompt.Tags) ? new List<string>() : new List<string>(prompt.Tags.Split(' '));
				for(int i = 0; i < promptTags.Count; ++i)
				{
					promptTags[i] = promptTags[i].SuperTrim();
				}

				if(promptTags.Count == 0 && searchTags.Count == 0)
					ranking	+= 0.1500;
				else
				if((promptTags.Count == 0 && searchTags.Count == 1) || (promptTags.Count == 1 && searchTags.Count == 0))
					ranking += 0.0750;
				else
				if((promptTags.Count == 0 && searchTags.Count == 2) || (promptTags.Count == 2 && searchTags.Count == 0))
					ranking += 0.0375;
				else
				{
					double	tagsRanking	= 0.1500 / (promptTags.Count + searchTags.Count);

					for(int i = 0; i < promptTags.Count; ++i)
					{
						if(searchTags.Contains(promptTags[i]))
							ranking += tagsRanking;
					}

					for(int i = 0; i < searchTags.Count; ++i)
					{
						if(promptTags.Contains(searchTags[i]))
							ranking += tagsRanking;
					}
				}

				prompt.Ranking					= ranking;

				if(searchBoundAudioPrompt != null && key == searchBoundAudioPrompt)
				{
					AudioSearchResult.BoundAudioPrompt	= prompt;
					continue;
				}
				else
				if(ranking > 0.75)
				{
					while(searchRankings.ContainsKey(ranking)) ranking += 0.000000001;
					{
						searchRankings.Add(ranking, prompt);
					}
				}
			}

			AudioSearchResult.Total	= searchRankings.Count;
			AudioSearchResult.Limit	= limit;
			AudioSearchResult.Skip	= skip;

			foreach(double key in new List<double>(searchRankings.Keys).FastReverse())
			{
				if(skip-- <= 0)
				{
					if(limit-- <= 0) break;
					AudioPrompt	prompt	= searchRankings[key];
					AudioSearchResult.AudioPrompts.Add(key, prompt);
				}
			}
			return AudioSearchResult;
		}

		public static Dictionary<string, AudioDuplicateCheckResult> DuplicateCheck(List<AudioDuplicateCheck> checks)
		{
			Dictionary<string, List<string>>			keys	= new Dictionary<string, List<string>>();
			Dictionary<string, AudioDuplicateCheckResult>	results	= new Dictionary<string, AudioDuplicateCheckResult>();

			foreach(AudioDuplicateCheck check in checks)
			{
				AudioDuplicateCheckResult	dcr	= new AudioDuplicateCheckResult(check.Filename);
				results.Add(check.ID, dcr);

				string[]	tags	=	ResolvedTagsForDuplicateCheck(check.Tags);

				string	key		= string.Format
				(	"{0}♦{1}♦{2}",
					check.PromptText.SuperTrim(),
					check.VoiceTalent.SuperTrim(),
					string.Join(" ", tags)
				);

				if(keys.ContainsKey(key))
				{
					foreach(string s in keys[key])
						dcr.LocalDuplicates.Add(s);
					keys[key].Add(check.ID);
				}
				else
					keys.Add(key, new List<string> { check.ID });

				foreach(KeyValuePair<string, AudioPrompt> kvp in AudioPromptDataAccess.GetAll())
				{
					AudioPrompt	prompt	= kvp.Value;

					if(!prompt.Deprecated)
					{
						if(prompt.Tags == null)
							tags	= new string[0];
						else
						{
							tags	= ResolvedTagsForDuplicateCheck(prompt.Tags);
						}

					// This logic expects that there is only one match that is not deprecated.

						key		= string.Format
						(	"{0}♦{1}♦{2}",
							prompt.PromptText.SuperTrim(),
							prompt.VoiceTalent.SuperTrim(),
							string.Join(" ", tags)
						);

						if(keys.ContainsKey(key))
						{
							foreach(string id in keys[key])
								results[id].CloudDuplicate	= prompt.Name;
						}
					}
				}
			}

			return results;
		}


		/// <summary>
		/// Ensures that the tags are sorted and lowercase
		/// </summary>
		/// <param name="originalTags"></param>
		/// <returns>Tags sorted alphabetically and all lowercase.</returns>
		private static string[] ResolvedTagsForDuplicateCheck(string originalTags)
		{
			string[] tags	= originalTags.SuperTrim().Split(' ');	// results in lowercase
			Array.Sort(tags);
			return tags;
		}
	}
}


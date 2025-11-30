namespace Declarations
{

	export class ArgumentError extends Error
	{
	}

	export class ConfigurationError extends Error
	{
	}

	export namespace VersionDifferences
	{
		/**
		Identifies the side this data is on: Original or Revision.
		*/
		export enum DiffSide
		{
			Original,
			Revision,
			NotSpecified
		}
	}

	export namespace ThemeName
	{
/**
 * Widget Factory Theme names
 */
		export const Default = 'Default';
		export const ScriptDocument = 'ScriptDocument';
		export const Definitions = 'Definitions';
		export const FriendlyNames = 'FriendlyNames';
		export const PropertySheet = 'PropertySheet';
	}

	export namespace StyleName
	{
/**
	Widget Style names
*/

		export const ConditionValues = "ConditionValues";
		export const Definition = "Definition";
		export const Dropdown = "Dropdown";
		export const Indicator = "Indicator";
		export const InputEditor = "InputEditor";
		export const Language = "Language";
		export const LimitedBoolean = 'LimitedBoolean';
		export const Paragraph = "Paragraph";
		export const PromptList = "PromptList";
		export const QuestionLabel = "QuestionLabel";
		export const Semantics = "Semantics";
		export const Tags = "Tags";
		export const Time = "Time";
		export const TransferLabel = "TransferLabel";
	}
}
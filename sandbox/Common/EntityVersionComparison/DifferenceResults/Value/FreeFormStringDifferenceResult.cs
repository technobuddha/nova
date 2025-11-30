using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Includes the original string and the changes that were found
	/// between two versions of it.
	/// </summary>
	/// <remarks>
	/// <para>Strings can be either free form or enumerated (a fixed list of values).
	/// When free form, we are interested in a single string that shows
	/// elements of addition and deletion.</para>
	/// <para>For example: Original is "This was good" and the 
	/// revision is "This is good". The actions look like this:
	/// Delete at 5 for 3 characters. Add "is" at 5.</para>
	/// <para>When fixed value, the entire string is either unchanged or changed.
	/// When unchanged, the string has no differences list.</para>
	/// <para>When changed, the string is the combination of two strings, the original
	/// marked as deleted and the replacement marked as added.</para>
	/// <para>For example, the original is "red" and the revision is "blue".
	/// The actions look like this:
	/// Delete from 0 to 3. Add "blue" at 0.</para>
	/// </remarks>
	public class FreeFormStringDifferenceResult : BaseValueHoldingDifferenceResult<string>
	{
		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="original">The original string.</param>
		public FreeFormStringDifferenceResult(
			string original, string revision, DifferenceType differenceType) 
			: base(original, revision, differenceType)
		{
		}

		public override string Type
		{
			get
			{
				return "Value.String.FreeForm";
			}
		}

		/// <summary>
		/// A list of all additions, deletions, and no changes
		/// in the order they are found. Designed to let the UI
		/// create a visual of the string, showing all additions
		/// and deletions.
		/// </summary>
		/// <remarks>
		/// <para>If the entire text was deleted, there will be one
		/// part reflect that text as "del".</para>
		/// <para>If the entire text was added, there will be one
		/// part reflect that text as "add".</para>
		/// </remarks>
		[JsonProperty]
		public List<StringPart> Parts
		{
			get { return _parts; }
		}
		private List<StringPart> _parts = new List<StringPart>();

		/// <summary>
		/// Adds the text as one or more actions. If the text contains
		/// a linefeed, it is split and each linefeed is a separate part.
		/// </summary>
		/// <param name="text"></param>
		/// <param name="action"></param>
		protected void AddPart(string text, string action)
		{
			var parts = text.Split('\n');
			bool needsLineFeed = false;
			foreach (var part in parts)
			{
				if (needsLineFeed)
					LineFeed();
				_parts.Add(new StringPart(action, part));
				needsLineFeed = true;
			}

		}

		/// <summary>
		/// Adds an addition to the Parts property.
		/// </summary>
		/// <param name="text">The text associated with the action.</param>
		public void Addition(string text)
		{
			AddPart(text, "add");
		}

		/// <summary>
		/// Adds a deletion to the Parts property.
		/// </summary>
		/// <param name="text">The text associated with the action.</param>
		public void Deletion(string text)
		{
			AddPart(text, "del");
		}

		/// <summary>
		/// Adds a no change to the Parts property.
		/// </summary>
		/// <param name="text">The text associated with the action.</param>
		public void NoChange(string text)
		{
			AddPart(text, "nc");
		}

		/// <summary>
		/// Adds a no change to the Parts property.
		/// </summary>
		/// <param name="text">The text associated with the action.</param>
		public void LineFeed()
		{
			_parts.Add(new StringPart("lf", ""));
		}

#if true
#else
		/// <summary>
		/// Details about how the Original was changed to become the revision string.
		/// </summary>
		[JsonProperty]
		public List<BaseStringChange> Changes
		{
			get { return _changes; }
		}
		private List<BaseStringChange> _changes = new List<BaseStringChange>();

		/// <summary>
		/// Use to identify the indices for an addition.
		/// </summary>
		/// <param name="text">The text to insert.</param>
		/// <param name="insertAt">Offset into the Original for the start of an addition,
		/// where 0 is the first character.</param>
		public void Addition(int insertAt, string text)
		{
			_changes.Add(new AdditionStringChange(insertAt, text));
		}

		/// <summary>
		/// Use to identify the indices for a deletion.
		/// </summary>
		/// <param name="startAt">Offset into the Original for the start of a deletion,
		/// where 0 is the first character.</param>
		/// <param name="length">Number of characters to delete from startAt.</param>
		public void Deletion(int startAt, string textRemoved)
		{
			_changes.Add(new DeletionStringChange(startAt, textRemoved));
		}
#endif
	}


#if true
	/// <summary>
	/// Describes a single part of the string that has 
	/// been added, deleted, or not changed.
	/// </summary>
	public class StringPart
	{
		public StringPart(string action, string text)
		{
			Action = action;
			Text = text.Replace("\n", BaseDifferenceResult.NewLineToken);
		}
		/// <summary>
		/// The text to describe the action: "add", "del", "nc", "lf".
		/// </summary>
		[JsonProperty]
		public string Action { get; private set; }

		/// <summary>
		/// The text associated with this action.
		/// </summary>
		[JsonProperty]
		public string Text { get; private set; }

		public override string ToString()
		{
			return Action + ": " + Text;
		}
	}
#else
	/// <summary>
	/// Base class to describing a change made between
	/// original and revision of a string.
	/// </summary>
	abstract public class BaseStringChange
	{
		/// <summary>
		/// The text to describe the action: "add", "del".
		/// </summary>
		[JsonProperty]
		public abstract string Action { get; }
	}

	/// <summary>
	/// Describes an addition to the original to get
	/// to the revision.
	/// </summary>
	public class AdditionStringChange : BaseStringChange
	{
		public AdditionStringChange(int insertAt, string text)
		{
			InsertAt = insertAt;
			Text = text;
		}
		[JsonProperty]
		public string Text { get; private set; }
		[JsonProperty]
		public int InsertAt { get; private set; }

		public override string Action
		{
			get
			{
				return "add";
			}
		}
	}

	/// <summary>
	/// Describes a deletion to get from the original to the 
	/// revision string.
	/// </summary>
	public class DeletionStringChange : BaseStringChange
	{
		public DeletionStringChange(int startAt, string textRemoved)
		{
			TextRemoved = textRemoved;
			StartAt = startAt;
			Length = textRemoved.Length;
		}
		public override string Action
		{
			get
			{
				return "del";
			}
		}
		/// <summary>
		/// Index into the original string where the first 
		/// character to delete exists. 0 based.
		/// </summary>
		[JsonProperty]
		public int StartAt { get; private set; }
		/// <summary>
		/// Number of characters to delete from StartAt. 
		/// </summary>
		[JsonProperty]
		public int Length { get; private set; }

		/// <summary>
		/// The text that is removed
		/// </summary>
		[JsonProperty]
		public string TextRemoved { get; private set; }
	}
#endif

}

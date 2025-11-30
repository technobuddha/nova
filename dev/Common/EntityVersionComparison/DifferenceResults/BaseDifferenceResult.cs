using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Base class for describing the differences found between two versions
	/// of an item.
	/// </summary>
	[JsonObject(MemberSerialization.OptIn)]
	abstract public class BaseDifferenceResult : IDifferenceResult
	{
		public const string NewLineToken = "{NEWLINE}";

		/// <summary>
		/// Used by Json output to identify the object
		/// </summary>
		[JsonProperty(PropertyName = "$type")]
		public abstract string Type { get; }

		/// <summary>
		/// When true, this difference result reflects changes itself
		/// or in its children.
		/// </summary>
		public bool HasPropertyChanges
		{
			get
			{
				return HasPropertyChangesToItself() || HasChildrenWithPropertyChanges;
			}
		}

		/// <summary>
		/// Determines if this class itself has changes,
		/// ignoring children.
		/// </summary>
		/// <returns>When true, it indicates changes.</returns>
		protected abstract bool HasPropertyChangesToItself();

		/// <summary>
		/// When true, it has child results with changes.
		/// </summary>
		[JsonProperty("CPC")]	// shorter name to avoid bloat in the JSON output.
		public bool  HasChildrenWithPropertyChanges
		{
			get
			{
#if true
				if (!_hasChildrenWithChanges.HasValue)
					_hasChildrenWithChanges = CheckForChildrenWithPropertyChanges();
				return _hasChildrenWithChanges.Value;
#else
				return CheckForChildrenWithPropertyChanges();
#endif
			}
		}
		private bool? _hasChildrenWithChanges;

		public void ResetHasChildrenWithPropertyChanges()
		{
			_hasChildrenWithChanges = null;
		}

		/// <summary>
		/// Asks children if they have any properties with changes.
		/// </summary>
		/// <returns>This class always returns false since it has no children.
		/// Subclass to change behavior.</returns>
		protected virtual bool CheckForChildrenWithPropertyChanges()
		{
			return false;
		}
	}
}

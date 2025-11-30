using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// EntityDifferenceDetector for LoopBlock class.
	/// Selects property DifferenceDetectors based on LoopBlock.LoopType.
	/// </summary>
	public class LoopBlockEntityDifferenceDetector : EntityDifferenceDetector
	{
		protected override IEntityStateIncludesProperty CreateEntityStateIncludesProperty()
		{
			return new LoopBlockIncludesProperty();
		}
#if false
		public LoopBlockEntityDifferenceDetector() : base()
		{
			this.IncludePropertyHandler = IncludeProperty;

			PrepareSupportedProperties();
		}

		/// <summary>
		/// Each LoopType has a list of the property names it supports.
		/// If LoopType is not here, it doesn't support any properties.
		/// </summary>
		private Dictionary<LoopType, List<string>> _supportedProperties;

		protected void PrepareSupportedProperties()
		{
			_supportedProperties = new Dictionary<Objects.ModuleComponents.LoopType, List<string>>();
			_supportedProperties.Add(LoopType.CountBased, 
				new List<string>() 
				{
					nameof(LoopBlock.LoopCount),
				});

			_supportedProperties.Add(LoopType.TimeBased,
				new List<string>() // omits Presence and Post Accept
				{
					nameof(LoopBlock.LoopTime),
				});
		}

		/// <summary>
		/// Determines the properties based on the LoopBlock.LoopType property.
		/// </summary>
		/// <param name="entitySource"></param>
		/// <param name="differenceSource"></param>
		/// <returns></returns>
		private bool IncludeProperty(IEntitySource entitySource, IPropertyDifferenceSource differenceSource)
		{
			LoopBlock loopBlock = entitySource.Entity as LoopBlock;
			if (loopBlock == null)
				return false;
			string propertyName = differenceSource.GetName();
			if (propertyName == nameof(LoopBlock.LoopType))
				return true;

			List<string> actionProperties = null;
			if (_supportedProperties.TryGetValue(loopBlock.LoopType, out actionProperties))
				if (actionProperties.Contains(propertyName))
					return true;
			return false;
		}
#endif
	}
}

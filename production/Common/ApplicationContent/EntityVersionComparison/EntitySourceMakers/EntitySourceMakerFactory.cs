using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// Factory for EntitySourcesMakers in this app.
	/// Assign EntitySourceMakerAttributes to any entity that replaces the 
	/// default EntitySourceMaker, which is AttributeSuppliedEntitySourceMaker.
	/// </summary>
	public class EntitySourceMakerFactory : AttributeSuppliedEntitySourceMakerFactory
	{
	}

}

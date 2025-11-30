using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	/// <summary>
	/// A quick way to generate an EntityList for unit tests.
	/// </summary>
	public class CreateEntityListRunner
	{
		public CreateEntityListRunner(bool fillSources) : this(fillSources, "EntityName")
		{

		}
		public CreateEntityListRunner(bool fillSources, string entityName)
		{
			EntityName = entityName;
			if (fillSources)
				DefaultSources();
		}

		public string EntityName { get; private set; }

		public bool SupportsEntitySimilarities { get; set; }

		/// <summary>
		/// Predefined EntityDifferenceSources that can be included
		/// in the CreateEntityList function. Call DefaultSources
		/// to prepopulate.
		/// </summary>
		public Dictionary<string, IIdentityEntitySource> EntitySources
		{
			get { return _entitySources; }
		}
		Dictionary<string, IIdentityEntitySource> _entitySources = new Dictionary<string, IIdentityEntitySource>();

		public IdentityEntitySource GetEntitySource(string sourceName)
		{
			IIdentityEntitySource entity = null;
			if (_entitySources.TryGetValue(sourceName, out entity))
				return (IdentityEntitySource)entity.Clone();
			throw new InvalidOperationException();
		}
		/// <summary>
		/// Creates 5 Sources, named "Source1" to "Source5" and with keys of "Source1" to "Source5".
		/// Plus it creates two variations of each, with the same named properties, but
		/// differences in property values.
		/// </summary>
		public void DefaultSources()
		{
			EntitySources.Add(DefaultSource1Name, CreateSource1(DefaultSource1Key));
			EntitySources.Add(DefaultSource2Name, CreateSource2(DefaultSource2Key));
			EntitySources.Add(DefaultSource3Name, CreateSource3(DefaultSource3Key));
			EntitySources.Add(DefaultSource1OneDiffName, CreateSource1FirstDiff(DefaultSource1Key));
			EntitySources.Add(DefaultSource1AllDiffName, CreateSource1AllDiff(DefaultSource1Key));
			EntitySources.Add(DefaultSource2OneDiffName, CreateSource2FirstDiff(DefaultSource2Key));
			EntitySources.Add(DefaultSource2AllDiffName, CreateSource2AllDiff(DefaultSource2Key));
			EntitySources.Add(DefaultSource3OneDiffName, CreateSource3FirstDiff(DefaultSource3Key));
			EntitySources.Add(DefaultSource3AllDiffName, CreateSource3AllDiff(DefaultSource3Key));
		}

		public const string DefaultSource1Name = "Source1";
		public const string DefaultSource1OneDiffName = "Source1B";
		public const string DefaultSource1AllDiffName = "Source1C";
		public const string DefaultSource2Name = "Source2";
		public const string DefaultSource2OneDiffName = "Source2B";
		public const string DefaultSource2AllDiffName = "Source2C";
		public const string DefaultSource3Name = "Source3";
		public const string DefaultSource3OneDiffName = "Source3B";
		public const string DefaultSource3AllDiffName = "Source3C";
		public const string DefaultSource1Key = "Key1";
		public const string DefaultSource2Key = "Key2";
		public const string DefaultSource3Key = "Key3";


		/// <summary>
		/// Creates an EntityList based on the pattern in keyDescription.
		/// </summary>
		/// <remarks>
		/// <para>Key description is Json representing arrays of strings where the outer
		/// array is the top level keys. The child arrays keep the parent key as
		/// the first item of the array.</para>
		/// <para>["Key1", "Key2", {'Key': "Key3", 'Children':["ChildKey3_1", "ChildKey3_2"]}].
		/// This represents three items in the top level. Key3 has 2 children.</para>
		/// <para>Each key string can have multiple parts in a colon delimited list.
		/// Part1 must be the key. Part2 must be the name of a Source defined in "Sources".
		/// For example: "Key1:Source1"</para>
		/// </remarks>
		/// <param name="json"></param>
		/// <returns></returns>
		public EntityList CreateEntityList(string json)
		{
			if (!json.StartsWith("["))
				json = "[" + json + "]";

			JArray list = JsonConvert.DeserializeObject(json) as JArray;
			if (list == null)
				throw new ArgumentException();

			EntityList result = new EntityList();
			CreateNodes(list, result);
			return result;
		}

		private void CreateNodes(JArray list, EntityList parent)
		{
			foreach (var item in list)
			{
				if (item is JValue)
				{
					string keyHolder = ((JValue)item).Value.ToString();
					IIdentityEntitySource entity = CreateEntityFromKeyHolder(keyHolder);
					parent.Add(new EntityNode(entity));
				}
				else if (item is JObject)
				{
					JObject withChildren = (JObject)item;
					string keyHolder = withChildren["Key"].ToString();
					IIdentityEntitySource entity = CreateEntityFromKeyHolder(keyHolder);
					EntityWithChildrenNode parentNode = new EntityWithChildrenNode(entity);
					parent.Add(parentNode);
					CreateNodes((JArray)withChildren["Children"], parentNode.Children);
				}
			}
		}

		private IdentityEntitySource CreateEntityFromKeyHolder(string keyHolder)
		{
			string[] parts = keyHolder.Split(':');
			IdentityEntitySource entity = null;
			if (parts.Length > 1)
				entity = GetEntitySource(parts[1]);
			else
				entity = new IdentityEntitySource(EntityName, parts[0], new object(), null, null);
			return entity;
		}

		public IdentityEntitySource CreateOneStringProperty(string key, string value, string propertyName = "PropertyName")
		{
			IdentityEntitySource source = new IdentityEntitySource(EntityName, key, new object());
			if (SupportsEntitySimilarities)
			{
				source.AddProperty(propertyName, value,
					new EnumeratedStringDifferenceDetector(),
					new EnumeratedStringSimilarityDetector());
			}
			else
				source.AddProperty(propertyName, value, new EnumeratedStringDifferenceDetector(), null);
			return source;
		}

		public IdentityEntitySource CreateMultipleStringProperties(string key, string[] values, string basePropertyName = "PropertyName")
		{
			IdentityEntitySource source = new IdentityEntitySource(EntityName, key, new object());
			for (int i = 0; i < values.Length; i++)
				if (SupportsEntitySimilarities)
				{
					source.AddProperty(basePropertyName + i.ToString(), values[i],
						new EnumeratedStringDifferenceDetector(),
						new EnumeratedStringSimilarityDetector());
				}
				else
					source.AddProperty(basePropertyName + i.ToString(), values[i],
						new EnumeratedStringDifferenceDetector(), null);
			return source;
		}

		/// <summary>
		/// "abc", "def", "ghi"
		/// </summary>
		public IdentityEntitySource CreateSource1(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc", "def", "ghi" });
		}
		/// <summary>
		/// "abc1B", "def", "ghi"
		/// </summary>
		public IdentityEntitySource CreateSource1FirstDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc1B", "def", "ghi" });
		}
		/// <summary>
		/// "abc1B", "def1B", "ghi1B"
		/// </summary>
		public IdentityEntitySource CreateSource1AllDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc1C", "def1C", "ghi1C" });
		}

		/// <summary>
		/// "abc2", "def2", "ghi2"
		/// </summary>
		public IdentityEntitySource CreateSource2(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc2", "def2", "ghi2" });
		}

		/// <summary>
		/// "abc2B", "def", "ghi"
		/// </summary>
		public IdentityEntitySource CreateSource2FirstDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc2B", "def2", "ghi2" });
		}
		/// <summary>
		/// "abc2B", "def2B", "ghi2B"
		/// </summary>
		public IdentityEntitySource CreateSource2AllDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc2C", "def2C", "ghi2C" });
		}

		/// <summary>
		/// "abc3", "def3", "ghi3"
		/// </summary>
		public IdentityEntitySource CreateSource3(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc3", "def3", "ghi3" });
		}

		/// <summary>
		/// "abc3B", "def", "ghi"
		/// </summary>
		public IdentityEntitySource CreateSource3FirstDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc3B", "def3", "ghi3" });
		}
		/// <summary>
		/// "abc3B", "def3B", "ghi3B"
		/// </summary>
		public IdentityEntitySource CreateSource3AllDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc3C", "def3C", "ghi3C" });
		}

		/// <summary>
		/// "abc4", "def", "ghi"
		/// </summary>
		public IdentityEntitySource CreateSource4(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc4", "def4", "ghi4" });
		}

		/// <summary>
		/// "abc4B", "def", "ghi"
		/// </summary>
		public IdentityEntitySource CreateSource4FirstDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc4B", "def4", "ghi4" });
		}
		/// <summary>
		/// "abc4B", "def4B", "ghi4B"
		/// </summary>
		public IdentityEntitySource CreateSource4AllDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc4C", "def4C", "ghi4C" });
		}

		/// <summary>
		/// "abc5", "def", "ghi"
		/// </summary>
		public IdentityEntitySource CreateSource5(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc5", "def5", "ghi5" });
		}

		/// <summary>
		/// "abc5B", "def", "ghi"
		/// </summary>
		public IdentityEntitySource CreateSource5FirstDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc5B", "def5", "ghi5" });
		}
		/// <summary>
		/// "abc5B", "def5B", "ghi5B"
		/// </summary>
		public IdentityEntitySource CreateSource5AllDiff(string key)
		{
			return CreateMultipleStringProperties(key, new[] { "abc5C", "def5C", "ghi5C" });
		}

		/// <summary>
		/// Creates an EntityList based on the pattern in keyDescription.
		/// </summary>
		/// <remarks>
		/// <para>Key description is Json representing arrays of strings where the outer
		/// array is the top level keys. The child arrays keep the parent key as
		/// the first item of the array.</para>
		/// <para>["Key1", "Key2", {'Key': "Key3", 'Children':["ChildKey3_1", "ChildKey3_2"]}].
		/// This represents three items in the top level. Key3 has 2 children.</para>
		/// </remarks>
		/// <param name="json"></param>
		/// <returns></returns>
		public static CreateEntityListRunner Default
		{
			get { return _defaultRunner; }
		}
		private static CreateEntityListRunner _defaultRunner = new CreateEntityListRunner(true);

	}

	[TestClass]
	public class CreateEntityListRunnerTests
	{ 
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void TestCreateEntityList()
		{
			CreateEntityListRunner runner = new CreateEntityListRunner(true, "EntityName");
			Assert.AreEqual("EntityName", runner.EntityName);
			Assert.IsTrue(runner.EntitySources.Count > 0);
			EntityList x = runner.CreateEntityList("['One', {'Key': 'Two', 'Children': ['Two-Child1', 'Two-Child2']}]");
			Assert.IsNotNull(x);
			Assert.AreEqual(2, x.Count);
			Assert.IsInstanceOfType(x[0], typeof(EntityNode));
			Assert.IsInstanceOfType(x[1], typeof(EntityWithChildrenNode));

		}

	}
}

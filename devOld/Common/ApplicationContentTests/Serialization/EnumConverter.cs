using System;
using System.Runtime.Serialization;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Newtonsoft.Json;
using Newtonsoft.Json.Converters;

namespace Eliza.Nova.Common.ApplicationContentTests.Objects.Conditions
{
	[TestClass]
	public class EnumConverterTests
	{
		[JsonConverter(typeof(ElizaEnumConverter))]
		private enum EnumTest1
		{
			A,
			B,
			C,
			D,
			E,

			[Obsolete] [EnumMember(Value = "A")]	F = A,
			[Obsolete] [EnumMember(Value = "B")]	G = B,
			[Obsolete] [EnumMember(Value = "C")]	H = C,
			[Obsolete] [EnumMember(Value = "D")]	I = D,
			[Obsolete] [EnumMember(Value = "E")]	J = E,
		}

		[JsonObject]
		private class EnumGood
		{
			public EnumGood(EnumTest1 e)
			{
				this.Value = e;
			}

			[JsonProperty]
			public EnumTest1 Value { get; set; }
		}

		[JsonConverter(typeof(StringEnumConverter))]
		private enum EnumTest2
		{
			A,
			B,
			C,
			D,
			E,

			[Obsolete]	F = A,
			[Obsolete]	G = B,
			[Obsolete]	H = C,
			[Obsolete] 	I = D,
			[Obsolete]	J = E,
		}

		[JsonObject]
		private class EnumBad
		{
			public EnumBad(EnumTest2 e)
			{
				this.Value = e;
			}

			[JsonProperty]
			public EnumTest2 Value { get; set; }
		}

		[TestMethod TestCategory("Serialization") TestCategory("EnumConverter")]
		public void ElizaEnumConverterSerialize()
		{
			var jss	= new JsonSerializerSettings();
			jss.TypeNameHandling	= TypeNameHandling.None;

			#pragma warning disable CS0612
			Assert.AreEqual(@"{""Value"":""A""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.A), jss));
			Assert.AreEqual(@"{""Value"":""B""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.B), jss));
			Assert.AreEqual(@"{""Value"":""C""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.C), jss));
			Assert.AreEqual(@"{""Value"":""D""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.D), jss));
			Assert.AreEqual(@"{""Value"":""E""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.E), jss));
			Assert.AreEqual(@"{""Value"":""A""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.F), jss));
			Assert.AreEqual(@"{""Value"":""B""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.G), jss));
			Assert.AreEqual(@"{""Value"":""C""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.H), jss));
			Assert.AreEqual(@"{""Value"":""D""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.I), jss));
			Assert.AreEqual(@"{""Value"":""E""}", JsonConvert.SerializeObject(new EnumGood(EnumTest1.J), jss));
			#pragma warning restore CS0612
		}

		[TestMethod TestCategory("Serialization") TestCategory("EnumConverter")]
		public void ElizaEnumConverterDeserialize()
		{
			#pragma warning disable CS0612
			Assert.AreEqual(EnumTest1.A, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""A""}").Value);
			Assert.AreEqual(EnumTest1.B, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""B""}").Value);
			Assert.AreEqual(EnumTest1.C, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""C""}").Value);
			Assert.AreEqual(EnumTest1.D, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""D""}").Value);
			Assert.AreEqual(EnumTest1.E, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""E""}").Value);
			Assert.AreEqual(EnumTest1.A, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""F""}").Value);
			Assert.AreEqual(EnumTest1.B, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""G""}").Value);
			Assert.AreEqual(EnumTest1.C, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""H""}").Value);
			Assert.AreEqual(EnumTest1.D, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""I""}").Value);
			Assert.AreEqual(EnumTest1.E, BasicSerializer.DeserializeFromJson<EnumGood>(@"{""Value"":""J""}").Value);
			#pragma warning restore CS0612
		}

		[TestMethod TestCategory("Serialization") TestCategory("EnumConverter")]
		public void StringConverterSerialize()
		{
			var jss	= new JsonSerializerSettings();
			jss.TypeNameHandling	= TypeNameHandling.None;

			#pragma warning disable CS0612
			Assert.AreEqual(@"{""Value"":""A""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.A), jss));
			Assert.AreEqual(@"{""Value"":""B""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.B), jss));
			Assert.AreEqual(@"{""Value"":""C""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.C), jss));
			Assert.AreEqual(@"{""Value"":""I""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.D), jss));
			Assert.AreEqual(@"{""Value"":""E""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.E), jss));
			Assert.AreEqual(@"{""Value"":""A""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.F), jss));
			Assert.AreEqual(@"{""Value"":""B""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.G), jss));
			Assert.AreEqual(@"{""Value"":""C""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.H), jss));
			Assert.AreEqual(@"{""Value"":""I""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.I), jss));
			Assert.AreEqual(@"{""Value"":""E""}", JsonConvert.SerializeObject(new EnumBad(EnumTest2.J), jss));
			#pragma warning restore CS0612
		}

		[TestMethod TestCategory("Serialization") TestCategory("EnumConverter")]
		public void StringEnumConverterDeserialize()
		{
			#pragma warning disable CS0612
			Assert.AreEqual(EnumTest2.A, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""A""}").Value);
			Assert.AreEqual(EnumTest2.B, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""B""}").Value);
			Assert.AreEqual(EnumTest2.C, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""C""}").Value);
			Assert.AreEqual(EnumTest2.D, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""D""}").Value);
			Assert.AreEqual(EnumTest2.E, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""E""}").Value);
			Assert.AreEqual(EnumTest2.A, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""F""}").Value);
			Assert.AreEqual(EnumTest2.B, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""G""}").Value);
			Assert.AreEqual(EnumTest2.C, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""H""}").Value);
			Assert.AreEqual(EnumTest2.D, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""I""}").Value);
			Assert.AreEqual(EnumTest2.E, BasicSerializer.DeserializeFromJson<EnumBad>(@"{""Value"":""J""}").Value);
			#pragma warning restore CS0612
		}
	}
}



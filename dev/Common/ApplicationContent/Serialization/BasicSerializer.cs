using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Serialization
{
	/// <summary>
	/// Class BasicSerializer.
	/// </summary>
	public static class BasicSerializer
	{
		private static JsonSerializerSettings jsonTypedSerializerSettings;

		private static JsonSerializerSettings jsonUntypedSerializerSettings;

		public static string SerializeToJson<T>(T objectToSerialize, bool typed = true) where T: class
		{
			string json = JsonConvert.SerializeObject(objectToSerialize, Newtonsoft.Json.Formatting.None, typed ? jsonTypedSerializerSettings : jsonUntypedSerializerSettings);

			return json;
		}

		public static T DeserializeFromJson<T>(string jsonString) where T: class
		{
			return JsonConvert.DeserializeObject<T>(jsonString, jsonTypedSerializerSettings);
		}

		public static T DeserializeFromJson<T>(string jsonString, IModuleResolver moduleResolver) where T : class
		{
			JsonSerializerSettings typedSerializerSettings = new JsonSerializerSettings
			{
				TypeNameHandling = TypeNameHandling.Objects,
				Binder = new ElizaSerializationBinder()
			};
			typedSerializerSettings.Converters.Add(new IsoDateTimeWithNullConverter());
			typedSerializerSettings.Converters.Add(new ModuleReferenceConverter(moduleResolver));

			return JsonConvert.DeserializeObject<T>(jsonString, typedSerializerSettings);
		}

		static BasicSerializer()
		{
			jsonTypedSerializerSettings = new JsonSerializerSettings
			{
				TypeNameHandling	= TypeNameHandling.Objects,
				Binder				= new ElizaSerializationBinder(),
				ContractResolver	= new ElizaContractResolver(),
			};
			jsonTypedSerializerSettings.Converters.Add(new IsoDateTimeWithNullConverter());
			jsonUntypedSerializerSettings = new JsonSerializerSettings
			{
				TypeNameHandling	= TypeNameHandling.None,
				Binder				= new ElizaSerializationBinder(),
				ContractResolver	= new ElizaContractResolver(),
			};
			jsonUntypedSerializerSettings.Converters.Add(new IsoDateTimeWithNullConverter());
		}
	}
}

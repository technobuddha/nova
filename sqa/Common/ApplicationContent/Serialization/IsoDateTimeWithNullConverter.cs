using System;
using Newtonsoft.Json;
using Newtonsoft.Json.Converters;

namespace Eliza.Nova.Common.ApplicationContent.Serialization
{
	public class IsoDateTimeWithNullConverter : IsoDateTimeConverter
	{
		public override object ReadJson(JsonReader reader, Type objectType, object existingValue, JsonSerializer serializer)
		{
			if (reader.Value == null)
				return DateTime.MinValue;
			if ((reader.Value is string) && String.IsNullOrWhiteSpace((string)reader.Value))
				return DateTime.MinValue;
			return base.ReadJson(reader, objectType, existingValue, serializer);
		}

		public override void WriteJson(JsonWriter writer, object value, JsonSerializer serializer)
		{
			base.WriteJson(writer, value, serializer);
		}
	}
}

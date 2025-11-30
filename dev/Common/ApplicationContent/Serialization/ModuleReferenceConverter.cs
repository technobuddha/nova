using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.Linq;

namespace Eliza.Nova.Common.ApplicationContent.Serialization
{
	public class ModuleReferenceConverter : JsonConverter
	{
		private List<Type> SupportedTypes = new List<Type>();
		public ModuleReferenceConverter(IModuleResolver moduleResolver)
		{
			SupportedTypes.Add(typeof(InboundModule));
			SupportedTypes.Add(typeof(OutboundModule));
			SupportedTypes.Add(typeof(SpeechModule));
			SupportedTypes.Add(typeof(EmailModule));
			SupportedTypes.Add(typeof(SmsModule));
			SupportedTypes.Add(typeof(FlowModule));
			SupportedTypes.Add(typeof(Eliza.Nova.Common.ApplicationContent.Objects.Modules.Module));
			ModuleResolver = moduleResolver;
		}

		public IModuleResolver ModuleResolver { get; set; }

		public override bool CanConvert(Type objectType)
		{
			bool canConvert = false;

			if (objectType == typeof(Application))
				canConvert = true;

			// looking for module reference... ModuleReference<>
			// NOVA-2183 - USE 4.0 VERSION
			// SEE DISCUSSIONS AT:
			// http://stackoverflow.com/questions/31809310/difference-between-nets-system-type-generictypearguments-and-system-type-getge
			// http://stackoverflow.com/questions/19503905/type-generictypearguments-property-vs-type-getgenericarguments-method
			else if ((objectType.Name.StartsWith("ModuleReference")))
			{
				Type[] genericTypes = objectType.GetGenericArguments().Where(t => !t.IsGenericParameter).ToArray<Type>();

				if ((genericTypes.Length == 1) && (SupportedTypes.Exists(st => string.Compare(st.FullName, genericTypes[0].FullName) == 0)))
				{
					canConvert = true;
				}
			}
#if false
			else if  ((objectType.Name.StartsWith("ModuleReference")) && ((objectType.GenericTypeArguments as Type[]).Length == 1))               
			{
				for (int i = 0; i < SupportedTypes.Count; i++)
				{
					if (String.Compare((objectType.GenericTypeArguments as Type[])[0].FullName, SupportedTypes[i].FullName, true) == 0)
					{
						canConvert = true;
						break;
					}
				}
			}
#endif
			return canConvert;
		}

		public override object ReadJson(JsonReader reader, Type objectType, object existingValue, JsonSerializer serializer)
		{
			if(reader.TokenType == JsonToken.Null)
				return null;
			else
			{
			// Load the JSON for the Result into a JObject
				JObject jsonObject = JObject.Load(reader);
				object newObject = null;
				if (jsonObject["$type"].Value<string>() == "SpeechApplication")
					newObject = Activator.CreateInstance(typeof(SpeechApplication), new Object[] { ModuleResolver });

				else if (jsonObject["$type"].Value<string>() == "SmsApplication")
					newObject = Activator.CreateInstance(typeof(SmsApplication), new Object[] { ModuleResolver });

				else if (jsonObject["$type"].Value<string>() == "EmailApplication")
					newObject = Activator.CreateInstance(typeof(EmailApplication), new Object[] { ModuleResolver });

				else
					newObject = Activator.CreateInstance(objectType, new Object[] { ModuleResolver });
				serializer.Populate(jsonObject.CreateReader(), newObject);

				return newObject;
			}
		}

		public override bool CanWrite
		{
			get { return false; }
		}

		public override void WriteJson(JsonWriter writer, object value, JsonSerializer serializer)
		{
			throw new NotImplementedException();
		}
	}
}

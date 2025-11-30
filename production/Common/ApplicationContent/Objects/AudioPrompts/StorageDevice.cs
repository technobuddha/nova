using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum StorageDevice
	{
		S3,
		Memory
	}
}
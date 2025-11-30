namespace Configuration
{
	export namespace Service
	{
		type	ConfigurationParameter	= 'Audio.Bucket'
										| 'Image.Bucket'
										;

		export function get(key: ConfigurationParameter):	JQueryPromise<string>
		{
			return Ajax<string>('Configuration', 'Get', { key: key });
		}

		export function version(): JQueryPromise<string>
		{
			return Ajax<string>('Configuration', 'Version');
		}
	}
}
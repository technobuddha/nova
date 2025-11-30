namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	public interface ISpeakable
	{
		SpokenAs?		SpokenAs				{ get; set; }

		string			SpokenAsCustomPath		{ get; set; }

		bool			SuppressCheck			{ get; set; }
	}
}

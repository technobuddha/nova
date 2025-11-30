using System.ComponentModel;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Directories
{
	public enum DirectoryType
	{
		[Description("Root0")]			Root0,
		[Description("Root1")]			Root1,
		[Description("Folder")]			Folder,
		[Description("Customer")]		Customer,
		[Description("Program")]		Program,
		[Description("Application")]	Application
	}
}

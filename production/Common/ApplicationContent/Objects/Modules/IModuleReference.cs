
namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	public interface IModuleReference
	{
		int												Reference			{ get; set; }
		string											Name				{ get; }
		string											Type				{ get; }
		Module											Module				{ get; }
		IModuleResolver									Resolver			{ get; set; }
        void											Resolve();
		void											SetReference(int moduleID, string moduleName, string moduleType);
	}
}

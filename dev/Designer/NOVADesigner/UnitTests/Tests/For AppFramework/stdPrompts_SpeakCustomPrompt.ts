/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />

interface StdPromptsConstructor {
    SpeakCustomPrompt(name: string, path?: string): string;
}

namespace Tests.AppFramework
{
	export namespace StdPromptsGroup
	{
		export namespace SpeakCustomPrompt
		{
			export class UnitTests extends tsUnit.TestClassExtended 
			{
                
				public Valid_Name()
				{
					this.areIdentical("Name", StdPrompts.SpeakCustomPrompt("Name"));
				}
				public Valid_Name_Empty()
				{	// no error checking is done on Name parameter
					this.areIdentical("", StdPrompts.SpeakCustomPrompt(""));
				}
				public Valid_Name_Null()
				{	// no error checking is done on Name parameter
					this.areIdentical(null, StdPrompts.SpeakCustomPrompt(null));
				}
				public Valid_Path_Empty()
				{
					this.areIdentical("Name", StdPrompts.SpeakCustomPrompt("Name", ""));
				}
				public Valid_Path_null()
				{
					this.areIdentical("Name", StdPrompts.SpeakCustomPrompt("Name", null));
				}
				public Valid_Path_WithoutSlashes()
				{	
					this.areIdentical("Path\\Name", StdPrompts.SpeakCustomPrompt("Name", "Path"));
				}

				public Valid_Path_WithTrailingLeftSlash()
				{
					this.areIdentical("Path\\Name", StdPrompts.SpeakCustomPrompt("Name", "Path\\"));
				}
				public Valid_Path_WithLeadingLeftSlash()
				{
					this.areIdentical("\\Path\\Name", StdPrompts.SpeakCustomPrompt("Name", "\\Path"));
				}
				public Valid_Path_WithMultipleLeftSlash()
				{
					this.areIdentical("\\Path\\Path2\\Name", StdPrompts.SpeakCustomPrompt("Name", "\\Path\\Path2\\"));
				}
				public Valid_Path_WithMultipleLeftSlashExceptTrailing()
				{	
					this.areIdentical("\\Path\\Path2\\Name", StdPrompts.SpeakCustomPrompt("Name", "\\Path\\Path2"));
				}
				public Valid_Path_WithMultipleRightSlash()
				{
					this.areIdentical("\\Path\\Path2\\Name", StdPrompts.SpeakCustomPrompt("Name", "/Path/Path2/"));
				}

			}
		}
	}
}



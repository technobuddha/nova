namespace Tests.Mocks
{
	interface IModuleComponentNote
	{
		$type: string;
		ID: string;
		Locked: boolean;
		NoteString:	string;
		InternalNote: boolean;
		ToDo: boolean;
	}

	export class ModuleComponentNote implements IModuleComponentNote
	{
		public $type: string;
		public ID: string;
		public Locked: boolean;
		public NoteString:	string;
		public InternalNote: boolean;
		public ToDo: boolean;
	}

}
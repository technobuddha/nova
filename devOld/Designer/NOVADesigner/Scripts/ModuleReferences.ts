namespace ModuleReferences
{
	type ModuleReferenceType	=	'module'
								|	'flowModule'
								|	'inboundModule'
								|	'speechModule'
								|	'outboundModule'
								|	'smsModule'
								|	'emailModule'
								;

	//#region class ModuleReference
	export class ModuleReference
	{
		constructor()
		constructor(type: string)
		constructor(object: any)
		constructor(object: any, type: string)
		constructor(object?: any, type?: string)
		{
			if(_.isString(object))	object = { Type: object };

			this.Reference			= _.defaultTo(object && object.Reference,		null);
			this.Name				= _.defaultTo(object && object.Name,			null);
			this.Type				= _.defaultTo(object && object.Type,			<ModuleReferenceType>(_.defaultTo(object && object.$type,	'Module').toSmallCase()));
			this.Order				= _.defaultTo(object && object.Order,			0);
		}

		public		Reference:				number;
		public		Name:					string;
		public		Type:					ModuleReferenceType;
		public		Order:					number;

		//#region serialize
		public		serialize(): any
		{
			return $.extend( { $type: `ModuleReference<${this.Type.toCapitalCase()}>` }, this);
		}
		//#endregion
		//#region createModule
		public		createModule(applicationID: number): Modules.Module
		{
			return Modules.deserialize( { $type: this.Type.toCapitalCase(), Name: this.Name, ModuleId: this.Reference, ApplicationId: applicationID } );
		}
		//#endregion

		//#region fromModule
		static		fromModule(module: Modules.Module) : ModuleReference
		{
			let mr	= new ModuleReference();
			mr.Reference	= module.ModuleId;
			mr.Name			= module.Name;
			mr.Type			= <ModuleReferenceType>module.$type.toSmallCase();

			return mr;
		}
		//#endregion
	}

	export function deserialize(object: any): ModuleReference
	{
		if(object)
		{
			if(object instanceof ModuleReference)
				return object;
			else
			{
				switch(object.$type)
				{
					case 'ModuleReference<Module>':				return new ModuleReference(object);
					case 'ModuleReference<FlowModule>':			return new ModuleReference(object);
					case 'ModuleReference<InboundModule>':		return new ModuleReference(object);
					case 'ModuleReference<SpeechModule>':		return new ModuleReference(object);
					case 'ModuleReference<OutboundModule>':		return new ModuleReference(object);
					case 'ModuleReference<SmsModule>':			return new ModuleReference(object);
					case 'ModuleReference<EmailModule>':		return new ModuleReference(object);
					default:									throw new Error(`Unknown ModuleReference $type "${object.$type}"`);
				}
			}
		}
		else
			return null;
	}
}

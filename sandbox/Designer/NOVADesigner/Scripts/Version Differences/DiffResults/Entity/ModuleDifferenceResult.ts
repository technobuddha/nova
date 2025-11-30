/// <reference path="../../Base DifferenceResult classes.ts" />
/// <reference path="../ListOfDifferenceResults.ts" />
namespace VersionDifferences
{

	/**
	 * Represents the data from an EntityDifferenceResult for "ModuleTreeNodeContainer"
	 * as more usable data. It exposes the names and attributes,
	 * while making the list of ChildrendifferenceResults its own, so this appears to be just a ModuleEntity.
	 * No direct association with a server side class.
	 */
	export class ModuleDifferenceResult extends ListOfDifferenceResults
	{
		constructor(moduleTreeNodeContainer: EntityDifferenceResult, treeNodeType: string)
		{
			super();
			if (!moduleTreeNodeContainer || moduleTreeNodeContainer.EntityName !== 'ModuleTreeNodeContainer')
				throw new Declarations.ArgumentError('');
			this.$type = 'ModuleDifferenceResults';
			this._convertKey(moduleTreeNodeContainer);
			this.List = moduleTreeNodeContainer.ChildrenDifferenceResults;
			this._treeNodeType = treeNodeType;
		}

		private _moduleType: string;
		private _moduleName: string;
		private _moduleID: string;
		private _containingViewName: string;
		private _languageCode: string;
		private _language: string;
		private _treeNodeType: string;

		/**
		Extracts values used by various members from the EntityDifferenceResult.Key.
		It has this format:
		[ModuleType]:[ModuleID]:[Container name]:[Language code if supported]
		*/
		private _convertKey(moduleTreeNodeContainer: EntityDifferenceResult): void
		{
			this._moduleName = moduleTreeNodeContainer.FriendlyName;
			this._moduleType = null;
			this._moduleID = null;
			this._containingViewName = null;
			this._languageCode = null;
			this._language = null;
			let re = /^([\w\s]+)\:(\d+)\:([\w\s]+)(\:([a-z|A-Z]+))?/;
			let m = re.exec(moduleTreeNodeContainer.Key);
			if (m.length)
			{
				this._moduleType = m[1];
				this._moduleID = m[2];
				this._containingViewName = m[3];
				if (m[5])
				{
					this._languageCode = m[5].toLowerCase();
					this._language = Languages.get(this._languageCode).Name;
				}
			}
		}

		public get moduleType(): string
		{
			return this._moduleType;
		}

		public get moduleName(): string
		{
			return this._moduleName;
		}
		public get  moduleID(): string
		{
			return this._moduleID;
		}
		public get containingViewName(): string
		{
			return this._containingViewName;
		}
		public get languageCode(): string
		{
			return this._languageCode;
		}
		public get language(): string
		{
			return this._language;
		}

		/**
		Creates a user friendly name that describes this instance.
		*/
		public get friendlyName(): string
		{
			let name = this._containingViewName === 'Content View' ? this._moduleName : this._containingViewName;
			if (name && this.language)
				name = `${name} (${this._language})`;
			return name;
		}
		public get treeNodeType(): string
		{
			return this._treeNodeType;
		}

	}

	/**
	 * Looks through the tree to find all EntityDifferenceResult for a "ModuleTreeNodeContainer",
	   and returns each in the form of a ModuleDifferenceResult.
	 * @param source
	 */
	export function getModuleDifferenceResults(source: BaseDifferenceResult): Array<ModuleDifferenceResult>
	{
		function findInChild(parent: BaseDifferenceResult, list: Array<ModuleDifferenceResult>)
		{
			let children = parent.getChildrenDifferenceResults();
			if (children)
				for (let i = 0; i < children.length; i++)
				{
					if (children[i] instanceof EntityDifferenceResult)
					{
						let edr = <EntityDifferenceResult>children[i];
						if (edr.EntityName === 'ModuleTreeNodeContainer')
						{
							let treeNodeType = parent.$type;
							if ((treeNodeType == 'TreeNode.NoChange') && parent.HasChildrenWithPropertyChanges)
								treeNodeType = 'TreeNode.Changed';
							list.push(new ModuleDifferenceResult(edr, treeNodeType));
							continue;
						}
					}
					findInChild(children[i], list);	// !!RECURSION
				}
		}
		let result = new Array<ModuleDifferenceResult>();
		findInChild(source, result);
		return result;
	}


	/**
	 * Looks through the tree to find a "ListOfDefinitionsTreeNodeContainer",
	   and returns it. Optimized to skip any children of ModuleTreeNodeContainer.
	 * @param source
	 */
	export function getDefinitionDifferenceResults(source: BaseDifferenceResult): EntityDifferenceResult
	{
		function findInChild(parent: BaseDifferenceResult)
		{
			let children = parent.getChildrenDifferenceResults();
			if (children)
				for (let i = 0; i < children.length; i++)
				{
					if (children[i] instanceof EntityDifferenceResult)
					{
						let edr = <EntityDifferenceResult>children[i];
						if (edr.EntityName === 'ListOfDefinitionsTreeNodeContainer')
							return edr;
						if (edr.EntityName === 'ModuleTreeNodeContainer')
						{
							continue;
						}
					}
					let found = findInChild(children[i]);	// !!RECURSION
					if (found)
						return found;
				}
		}
		let result: EntityDifferenceResult = null;
		result = findInChild(source);
		return result;
	}

}
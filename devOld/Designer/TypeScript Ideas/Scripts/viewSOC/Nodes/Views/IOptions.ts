namespace viewSOC
{

	/**
	 * The type name associated with the IOptions interface.
	 */
	export const InterfaceID_IOptions = "IOptions";
	/**
	 * The type name associated with the IOptionsContainer interface.
	 */
	export const InterfaceID_IOptionsContainer = "IOptionsContainer";
	/**
	 * The type name associated with the IOptionsInContainer interface.
	 */
	export const InterfaceID_IOptionsInContainer = "IOptionsInContainer";

	/**
	An interface to provide jqueryui-like options handling to a View.
	*/
	export interface IOptions
	{
		/**
		Assigns the option value associated with the key.
		Replaces any existing value.
		@param key - 
		@param value - The value for the key.
		@returns Same object for chaining.
		*/
		set(key: string, value: any): IOptions;

		/**
		Assigns 0 or more options, represented as key/value pairs.
		Replaces any existing value.
		*/
		setMultiple(options: StringDictionary<any>): void;

		/**
		Gets the option value associated with the key.
		@param key - The key to find
		@returns The value or undefined if the key is not included in the options.
		*/
		get(key: string): any;

		/**
		Gets the entire dictionary of existing options.
		*/
		getAll(): StringDictionary<any>;

		/**
		 * Similar to set, but never calls IOptionsContainer.canSetOption or optionChanged.
		 * Used to force a setting, usually to initialize the field.
		 * @param key
		 * @param value
		 */
		init(key: string, value: any);

		/**
		Assigns each option that has been set in the source to the same setting
		in the destination. Uses init() to set the value.
		*/
		transfer(destination: IOptions);

	}
	InterfaceInfo.define(null, InterfaceID_IOptions, null);

	/**
	 * Implementation of IOptions.
	 * While it can be used stand-alone, it targets being used as a mixin.
	 */
	export class OptionsManager implements IOptions
 	{
		/**
		The storage for the options.
		*/
		private _storage: StringDictionary<any>;

		/**
		 * Designed for mixin, to allow on-demand creation and initialization of
		 * the private storage, _options.
		 */
		protected getOptionsStorage(): StringDictionary<any>
		{
			if (_.isNil(this._storage))
				this._storage = {};
			return this._storage;
		}

		/**
		Assigns the option value associated with the key.
		Replaces any existing value.
		@param key - 
		@param value - The value for the key.
		@returns Same object for chaining.
		*/
		public set(key: string, value: any): IOptions
		{
			let storage = this.getOptionsStorage();
			storage[key] = _.defaultTo(value, null);
			return this;
		}

		/**
		Assigns 0 or more options, represented as key/value pairs.
		Replaces any existing value.
		*/
		public setMultiple(options: StringDictionary<any>): void
		{
			for (let name in options)
				this.set(name, options[name]);
		}

		/**
		Gets the option value associated with the key.
		@param key - The key to find
		@returns The value or undefined if the key is not included in the options.
		*/
		public get(key: string): any
		{
			let storage = this.getOptionsStorage();
			return storage[key];
		}

		/**
		Gets the entire dictionary of existing options.
		*/
		public getAll(): StringDictionary<any>
		{
			return this.getOptionsStorage();
		}

		/**
		 * Similar to set, but never calls IOptionsContainer.canSetOption or optionChanged.
		 * Used to force a setting, usually to initialize the field.
		 * @param key
		 * @param value
		 */
		public init(key: string, value: any)
		{
			let storage = this.getOptionsStorage();
			storage[key] = _.defaultTo(value, null);
			return this;
		}

		/**
		Assigns each option that has been set in the source to the same setting
		in the destination. Uses init() to set the value.
		*/
		public transfer(destination: IOptions)
		{
			let storage = this.getOptionsStorage();
			for (let key in storage)
			{
				if (storage[key] !== undefined)
					destination.init(key, storage[key]);
			}
		}

	}
	ClassInfo.define('viewSOC', OptionsManager, null, [InterfaceID_IOptions], NotITypeParameterlessCreator);


//#region mixins
	/**
		* To add code for all IOptions functions to your class,
	    * 1. Implement IOptions<T>
	    * 2. Add compatible dummy members as shown here.
		//#region mixin from mixin_Options replaces these
		public setOption(key: string, value: any): IOptions { return null; }
		public setOptions(options: StringDictionary<any>): void { } 
		public getOption(key: string): any { return undefined; }
		public getOptions(): StringDictionary<any> { return null; }
	    * 3. Create an instance of your new class and pass it into this function 
	    *    as part of namespace initialization code. 
	@toModify - the constructor (class name as a type) that will have its members replaced.
	*/
	export function mixin_OptionsManager(toModify: any): void
	{
		applyMixins(toModify.prototype, [OptionsManager.prototype]);
	}
//#endregion mixins

	/**
	Interface that lets Views expose an IOptions object.
	*/
	export interface IOptionsContainer
	{
		/**
		Access to the Options implementation.
		*/
		Options: IOptions;

		/**
		When an option is about to be set, it uses this to determine if it is allowed to be set.
		@return true when the option can be set.
		*/
		canSetOption(key: string, value: any): boolean;

		/**
		After an option's value has changed (not just set), this is called to notify
		the container of the change.
		*/
		optionChanged(key: string, oldValue: any, newValue: any);
	}
	InterfaceInfo.define(null, InterfaceID_IOptionsContainer);

	export interface IOptionsInContainer extends IOptions
	{
		/**
		Reference to the containing view.
		Subclasses can use this for additional processing of options.
		*/
		Container: IOptionsContainer;
	}
	InterfaceInfo.define(null, InterfaceID_IOptionsInContainer);

	/**
	 * OptionsManager that exposes the Container. 
	 * Abstract because the Container is meaningless without subclasses to consume it.
	 */
	export abstract class OptionsManagerInContainer extends OptionsManager implements IOptionsInContainer
	{
		constructor(container: IOptionsContainer)
		{
			super();
			this._container = container;
		}
		
		/**
		Reference to the containing view.
		Subclasses can use this for additional processing of options.
		*/
		public get Container(): IOptionsContainer
		{
			return this._container;
		}
		private _container: IOptionsContainer;

		/**
		 * Expands set to support canSetOption and optionChanged
		 * @param key
		 * @param value
		 */
		public set(key: string, value: any): IOptions
		{
			if (!this.Container)
				super.set(key, value);
			else if (this.Container.canSetOption(key, value))
			{
				let oldValue = this.get(key);
				if (oldValue !== value)	//!!PENDING: This should have a comparison function for type sensitive compares
				{
					super.set(key, value);
					this.Container.optionChanged(key, oldValue, value);
				}
			}
			return this;
		}
	}
	export class OptionsManagerInContainerCreator extends BaseClassCreator
	{
		public Container: IOptionsContainer;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.Container);
		}
	}

	ClassInfo.define("viewSOC", OptionsManagerInContainer, null, [InterfaceID_IOptionsInContainer], null);

}
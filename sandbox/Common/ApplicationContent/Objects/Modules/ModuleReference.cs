using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public class ModuleReference<T> : IModuleReference, IEquatable<ModuleReference<T>> where T : Module
	{
        #region Constructors
        public ModuleReference()
        {
            this.Resolver = null;
        }

        [JsonConstructor]
        public ModuleReference(IModuleResolver moduleResolver)
		{
            this.Resolver	= moduleResolver;
        }

        public ModuleReference(T module, IModuleResolver moduleResolver)
		:this(moduleResolver)
		{
			this.Module		= module;
		}

		public ModuleReference(int reference, string name, string type, IModuleResolver moduleResolver)
		{
			this._reference	= reference;
			this._name		= name;
			this._type		= type;
			this._module	= null;
            this.Resolver = moduleResolver;
        }
        #endregion

        #region Fields
        private	int			_reference;
		private T			_module;
		private string		_name;
		private string		_type;
#endregion

#region Properties
		[JsonProperty]
		public	int												Reference
		{
			get	{ return _reference;	}
			set { _reference = value;	}
		}

		[JsonProperty]
		public	string											Name
		{
			get
			{
                if(_name == null)
                    Resolve();
				return _name;
			}
			set	{ _name = value; }

		}

		[JsonProperty]
		public	string											Type
		{
			get
			{
                if (_type == null)
                    Resolve();
				return _type;
			}
			set { _type = value; }
		}

		[JsonProperty]
		public	int												Order
		{
			get;
			set;
		}

		[JsonIgnore]
		public	T												Module
		{
			get
			{
                if(_module == null)
					Resolve();
				return _module;
			}
			set
			{
				if(value != null)
				{
					_module		= value;
					_reference	= value.ModuleId;
					_name		= value.Name;
					_type		= value.Type;
				}
				else
				{
					_module		= null;
					_reference	= Module.ModuleId;
					_name		= null;
					_type		= null;
				}
			}
		}

		[JsonIgnore]
		public	IModuleResolver									Resolver				{ get; set; }

		[JsonIgnore]
		Module													IModuleReference.Module { get { return this.Module; } }
#endregion

#region Methods

        public void SetReference(int moduleID, string moduleName, string moduleType)
		{
			this._reference		= moduleID;
			this._name			= moduleName;
			this._type			= moduleType;
		}
        public void Resolve()
		{
            if (this.Resolver != null)
		        _module = this.Resolver.Load(_reference) as T;

			if(_module == null)
			{
				this._name	= null;
				this._type	= null;
			}
			else
			{
				_name	= _module.Name;
				_type	= _module.Type;
			}
		}
#endregion

#region IEquatable
        public virtual bool Equals(ModuleReference<T> other)
		{
			return	(other != null && this.GetType() == other.GetType()											) &&
					(this._reference.Equals(other._reference)													) &&
					(this._name		== null ? other._name		== null : this._name.Equals(other._name)		) &&
					(this._type		== null ? other._type		== null : this._type.Equals(other._type)		);
		}
#endregion
	}
}

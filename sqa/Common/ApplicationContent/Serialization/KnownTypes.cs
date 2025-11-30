using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;

namespace Eliza.Nova.Common.ApplicationContent.Serialization
{
	public static class KnownTypes
	{
		static KnownTypes()
		{
			_KnownTypes	= new Dictionary<string, Type>();

			_KnownTypes.Add("Boolean",			typeof(Boolean));
			_KnownTypes.Add("Byte",				typeof(Byte));
			_KnownTypes.Add("SByte",			typeof(SByte));
			_KnownTypes.Add("Int16",			typeof(Int16));
			_KnownTypes.Add("UInt16",			typeof(UInt16));
			_KnownTypes.Add("Int32",			typeof(Int32));
			_KnownTypes.Add("UInt32",			typeof(UInt32));
			_KnownTypes.Add("Int64",			typeof(Int64));
			_KnownTypes.Add("UInt64",			typeof(UInt64));
			_KnownTypes.Add("IntPtr",			typeof(IntPtr));
			_KnownTypes.Add("UIntPtr",			typeof(UIntPtr));
			_KnownTypes.Add("Char",				typeof(Char));
			_KnownTypes.Add("Double",			typeof(Double));
			_KnownTypes.Add("Single",			typeof(Single));

			_KnownTypes.Add("Nullable",			typeof(Nullable));

			_KnownTypes.Add("String",			typeof(String));
			_KnownTypes.Add("DateTime",			typeof(DateTime));
			_KnownTypes.Add("DateTimeOffset",	typeof(DateTimeOffset));
			_KnownTypes.Add("DayOfWeek",		typeof(DayOfWeek));
			_KnownTypes.Add("Decimal",			typeof(Decimal));
			_KnownTypes.Add("TimeSpan",			typeof(TimeSpan));
			_KnownTypes.Add("Guid",				typeof(Guid));

			_KnownTypes.Add("Dictionary",		typeof(Dictionary<,>));
			_KnownTypes.Add("List",				typeof(List<>));

			foreach
			(	Type type in
				(	from t in Assembly.GetExecutingAssembly().GetTypes()
					where 
						//t.IsAbstract		== false	&&
						t.IsClass			== true		&&
						t.IsVisible			== true
					select t
				)
			)
			{
				if(type.IsGenericType)
					_KnownTypes.Add(type.Name.Split('`')[0], type);
				else
					_KnownTypes.Add(type.Name, type);
			}
		}

		
		private	static	Dictionary<string, Type>	_KnownTypes	{ get; set; }

		public	static	Type						Lookup(string typeName)
		{
			if(_KnownTypes.ContainsKey(typeName))
				return _KnownTypes[typeName];
			else
			{
				lock(_KnownTypes)
				{
					int	pos1	= typeName.IndexOf('<');
					int	pos2	= typeName.LastIndexOf('>');
					if(pos1 == -1 || pos2 == -1)
						return null;

					Type		baseType	= Lookup(typeName.Substring(0, pos1));
					string[]	args		= typeName.Substring(pos1+1, pos2-(pos1+1)).Split(';');
					Type[]		types		= new Type[args.Length];

					for(int i = 0; i < args.Length; ++i)
						types[i] = Lookup(args[i]);

					Type	specific = baseType.MakeGenericType(types);
					_KnownTypes.Add(typeName, specific);

					return specific;
				}
			}
		}

		public	static	string						TypeName(Type type)
		{
			if(type.IsGenericType)
			{
				StringBuilder	sb = new StringBuilder();

				sb.Append(type.Name.Split('`')[0]);
				sb.Append('<');
				Type[]	types = type.GetGenericArguments();
				for(int i = 0; i < types.Length; ++i)
				{
					if(i > 0)
						sb.Append(';');
					sb.Append(TypeName(types[i]));
				}
				//for(int i = 0; i < type.GenericTypeArguments.Length; ++i)
				//{
				//	if(i > 0) sb.Append(';');
				//	sb.Append(TypeName(type.GenericTypeArguments[i]));
				//}
				sb.Append('>');

				string	typeName	= sb.ToString();

				if(!_KnownTypes.ContainsKey(typeName))
					_KnownTypes.Add(typeName, type);

				return typeName;
			}
			else
			{
				string	typeName	= type.Name;

				if(!_KnownTypes.ContainsKey(typeName))
					_KnownTypes.Add(typeName, type);

				return typeName;
			}
		}
	}
}

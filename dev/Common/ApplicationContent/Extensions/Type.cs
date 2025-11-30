using System;
using System.Diagnostics;
using System.Linq;
using System.Reflection;

namespace Eliza.Nova.Common.ApplicationContent
{
	public static partial class Extensions
	{
		#region GetDerivedTypes
		public static Type[] GetDerivedTypes(this Type baseType, Assembly assembly)
		{
			return (from t in assembly.GetTypes()
					where t.IsSubclassOf(baseType)
					select t
					).ToArray();
		}
		#endregion
		#region IsNullable
		public static bool IsNullable(this Type type)
		{
			if(type.IsValueType)
				return type.IsGenericType && type.GetGenericTypeDefinition() == typeof(Nullable<>);
			else
				return true;
		}
		#endregion
		#region IsConvertable
		public static bool IsConvertable(this Type type)
		{
			return typeof(IConvertible).IsAssignableFrom(type);
		}
		#endregion
		#region IsIntegerr
		public static bool IsInteger(this Type type)
		{
			return
			(	type == typeof(SByte)
			||	type == typeof(Byte)
			||	type == typeof(Int16)
			||	type == typeof(UInt16)
			||	type == typeof(Int32)
			||	type == typeof(UInt32)
			||	type == typeof(Int64)
			||	type == typeof(UInt64)
			);
		}
		#endregion
	}
}

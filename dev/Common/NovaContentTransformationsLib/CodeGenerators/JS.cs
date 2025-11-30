using Eliza.Nova.Common.ApplicationContent;
using System;
using System.Text;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators
{
	public class JS
	{
		public JS()
			:this(new StringBuilder())
		{
		}

		public	JS(StringBuilder sb)
		{
			_sb	= sb;
		}
		
		public static implicit operator StringBuilder(JS function) { return function._sb; }
				
		private string			_methodName;
		private	StringBuilder	_sb;

		#region Methods
		public	JS				Append(JS other)
		{
			_sb.EnsureCapacity(_sb.Length + other.Length);
			for(int i = 0; i < other.Length; ++i)
				_sb.Append(other[i]);
			return this;
		}

		public	JS				Append(StringBuilder other)
		{
			_sb.EnsureCapacity(_sb.Length + other.Length);
			for(int i = 0; i < other.Length; ++i)
				_sb.Append(other[i]);
			return this;
		}

		public	JS FunctionHeader(string methodName = "", string arguments = "")
		{
			_methodName	= methodName;

			_sb.AppendFormat("function {0}({1})", methodName, arguments).AppendLine();								//function declaration
			_sb.AppendLine("{");																		//Open brace
			_sb.Append('\t').Append("_ENTER('").Append(methodName).AppendLine("');");
			_sb.Append('\t').AppendLine("try");
			_sb.Append('\t').AppendLine("{");

			return this;
		}

		public	JS				FunctionFooter()
		{
			_sb.Append('\t').AppendLine("}");
			_sb.Append('\t').AppendLine("finally");
			_sb.Append('\t').AppendLine("{");
			_sb.Append('\t').Append('\t').Append("_EXIT('").Append(_methodName).AppendLine("');");
			_sb.Append('\t').AppendLine("}");
			_sb.Append("}"); //End bracket

			return this;
		}

		public	JS				FunctionComment(string name)
		{
			_sb.AppendLine("//////////////////////////////////////////////////////////");		//comment
			_sb.Append("// ").Append(name).Append(' ', name.Length > 53 ? 0 : 53 - name.Length).AppendLine("//");		//commented method name
			_sb.AppendLine("//////////////////////////////////////////////////////////");		//comment

			return this;
		}
				
		public	JS				Assign(string variable)
		{
			int		width	= (variable.Length)/4;

			return this.Append(variable).Append('\t', 13-width).AppendLine("=");
		}

		public	JS				Assign(string variable, string value)
		{
			int		width	= (variable.Length)/4;

			return this.Append(variable).Append('\t', 13-width).Append("= ").Append(value).AppendLine(";");
		}

		public	JS				AssignThis(string variable)
		{
			int		width	= (variable.Length + 10)/4;

			return this.Append("this.").Append(variable).Append('\t', 13-width).AppendLine("= ");
		}

		public	JS				AssignThis(string variable, string value)
		{
			int		width	= (variable.Length + 10)/4;

			return this.Append("this.").Append(variable).Append('\t', 13-width).Append("= ").Append(value).AppendLine(";");
		}

		public	JS				Property(string key, string value)
		{
			int		width	= (key.Length + 10)/4;

			return this.Append(key.ToJSString()).Append('\t', 13-width).Append(": ").Append(value);
		}

		public	JS				Comment(string format, object arg0)
		{
			return Comment(string.Format(format, arg0));
		}
		public	JS				Comment(string format, object arg0, object arg1)
		{
			return Comment(string.Format(format, arg0, arg1));
		}
		public	JS				Comment(string format, object arg0, object arg1, object arg2)
		{
			return Comment(string.Format(format, arg0, arg1, arg2));
		}
		public	JS				Comment(string value = "")
		{
			return this.Append("// ").Append(value).Append(' ', 67 - value.Length).AppendLine("//");
		}

		public	JS				Comment(int indent, string format, object arg0)
		{
			return Comment(indent, string.Format(format, arg0));
		}
		public	JS				Comment(int indent, string format, object arg0, object arg1)
		{
			return Comment(indent, string.Format(format, arg0, arg1));
		}
		public	JS				Comment(int indent, string format, object arg0, object arg1, object arg2)
		{
			return Comment(indent, string.Format(format, arg0, arg1, arg2));
		}
		public	JS				Comment(int indent, string value)
		{
			return this.Append("// ").Append(' ', indent*4).Append(' ', 67 - (indent*4 + value.Length)).AppendLine("//");
		}

		public	JS				Border()
		{
			return this.AppendLine("////////////////////////////////////////////////////////////////////////");
		}

		#endregion

		#region StringBuilder Implementation
		public	int				Capacity																						{ get { return _sb.Capacity;		}	set { _sb.Capacity		= value;		}	}
		public	char			this[int index]																					{ get { return _sb[index];		}	set { _sb[index]			= value;		}	}
		public	int				Length																							{ get { return _sb.Length;		}	set { _sb.Length			= value;		}	}
		public	int				MaxCapacity																						{ get { return _sb.MaxCapacity;	}													}
		public	JS				Append(bool value)																				{ _sb.Append(value);												return this;	}
		public	JS				Append(byte value)																				{ _sb.Append(value);												return this;	}
		public	JS				Append(char value)																				{ _sb.Append(value);												return this;	}
		public	JS				Append(char value, int repeatCount)																{ _sb.Append(value, repeatCount < 0 ? 0 : repeatCount);				return this;	}
		public	JS				Append(char[] value)																			{ _sb.Append(value);												return this;	}
		public	JS				Append(char[] value, int startIndex, int charCount)												{ _sb.Append(value, startIndex, charCount);							return this;	}
		public	JS				Append(decimal value)																			{ _sb.Append(value);												return this;	}
		public	JS				Append(double value)																			{ _sb.Append(value);												return this;	}
		public	JS				Append(short value)																				{ _sb.Append(value);												return this;	}
		public	JS				Append(int value)																				{ _sb.Append(value);												return this;	}
		public	JS				Append(long value)																				{ _sb.Append(value);												return this;	}
		public	JS				Append(object value)																			{ _sb.Append(value);												return this;	}
		public	JS				Append(sbyte value)																				{ _sb.Append(value);												return this;	}
		public	JS				Append(float value)																				{ _sb.Append(value);												return this;	}
		public	JS				Append(string value)																			{ _sb.Append(value);												return this;	}
		public	JS				Append(string value, int startIndex, int charCount)												{ _sb.Append(value, startIndex, charCount);							return this;	}
		public	JS				Append(ushort value)																			{ _sb.Append(value);												return this;	}
		public	JS				Append(uint value)																				{ _sb.Append(value);												return this;	}
		public	JS				Append(ulong value)																				{ _sb.Append(value);												return this;	}
		public	JS				AppendFormat(IFormatProvider provider, string format, params object[] arg)						{ _sb.AppendFormat(provider, format, arg);							return this;	}
		public	JS				AppendFormat(string format, params object[] arg)												{ _sb.AppendFormat(format, arg);									return this;	}
		public	JS				AppendLine()																					{ _sb.AppendLine();													return this;	}
		public	JS				AppendLine(string value)																		{ _sb.AppendLine(value);											return this;	}
		public	JS				AppendLine(char value)																			{ _sb.Append(value); _sb.AppendLine();								return this;	}
		public	JS				Clear()																							{ _sb.Clear();														return this;	}
		public	void			CopyTo(int sourceIndex, char[] destination, int destinationIndex, int count)					{ _sb.CopyTo(sourceIndex, destination, destinationIndex, count);					}
		public	int				EnsureCapacity(int value)																		{ return _sb.EnsureCapacity(value);													}
		public	bool			Equals(StringBuilder other)																		{ return _sb.Equals(other);															}
		public	JS				Insert(int index, bool value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, byte value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, char value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, char[] value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, char[] value, int startIndex, int charCount)									{ _sb.Insert(index, value, startIndex, charCount);					return this;	}
		public	JS				Insert(int index, decimal value)																{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, double value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, short value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, int value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, long value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, object value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, sbyte value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, float value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, string value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, string value, int count)														{ _sb.Insert(index, value, count);									return this;	}
		public	JS				Insert(int index, ushort value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, uint value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Insert(int index, ulong value)																	{ _sb.Insert(index, value);											return this;	}
		public	JS				Replace(char oldChar, char newChar)																{ _sb.Replace(oldChar, newChar);									return this;	}

		public JS Replace(string oldString, string newString)
		{
			_sb.Replace(oldString, newString);
			return this;
		}

		public	JS				Replace(char oldChar, char newChar, int startIndex, int count)									{ _sb.Replace(oldChar, newChar, startIndex, count);					return this;	}
		public	override string	ToString()																						{ return _sb.ToString();															}
		public	string			ToString(int startIndex, int length)															{ return _sb.ToString(startIndex, length); }
		#endregion
	}
}

using System;
using System.Globalization;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Functions
{
	public class Value: IEquatable<Value>, IComparable, IComparable<Value>, IDisposable
	{
		#region Constructors
		public Value(object data, DataType dataType)
		{
			this.Data		= data;
			this.DataType	= dataType;

			if(!dataType.ObjectIsCorrectType(data))
				throw new InvalidOperationException($"A value of type {dataType.ToString()} can not be created with a {data.GetType().Name}.");
		}

		public Value(object data)
		{
			if(data is Value)
			{
				this.Data		= ((Value)data).Data;
				this.DataType	= ((Value)data).DataType;
				return;
			}

			if
			(	data is byte
			||	data is sbyte
			||	data is short
			||	data is ushort
			||	data is int
			||	data is uint
			||	data is long
			||	data is ulong
			||	data is float
			||	data is double
			||	data is decimal
			)
			{
				data = Convert.ToDouble(data);
			}

			this.Data		= data;
			if(data == null)
			{
				this.DataType = DataType.Empty;
				return;
			}
			else
			{
				foreach(var value in Enum.GetValues(typeof(DataType)))
				{
					if(((DataType)value).ObjectIsCorrectType(data))
					{
						this.DataType	= ((DataType)value);
						return;
					}
				}
			}

			throw new ArgumentException(nameof(data), $"Type {data.GetType().Name} is not an acceptable type");
		}
		#endregion
		#region Properties
		public			object			Data				{ get; set; }

		public			DataType		DataType			{ get; set; }

		public			bool			IsEmpty				{ get { return this.DataType == DataType.Empty || (this.DataType == DataType.String && String.IsNullOrWhiteSpace((string)this.Data)); } }
		#endregion
		#region Methods
		public			string			AsString(CultureInfo culture = null)
		{
			if(culture == null)		culture	= CultureInfo.InvariantCulture;

			switch(this.DataType)
			{
				case DataType.Empty:			return String.Empty;
				case DataType.Boolean:
				{
					bool	data	= ((bool)this.Data);
					switch(culture.TwoLetterISOLanguageName)
					{
						case "es":	return data ? "cierto"	: "falso";
						default:	return data ? "true"	: "false";
					}
				}
				case DataType.Date:				return ((DateTime)this.Data).ToString(culture);
				case DataType.Number:
					if (this.Data is Double)
						return ((Double)this.Data).ToString(culture);
					if (this.Data is Int32)
						return ((Int32) this.Data).ToString(culture);
					throw new InvalidOperationException($"DataType {this.DataType.ToString()} can not be converted to number.");
				case DataType.String:			return ((string)this.Data);
				case DataType.DefinitionList:	return ((ListValue)this.Data).ToString(culture);
				case DataType.Prompt:			throw new InvalidOperationException($"DataType {this.DataType.ToString()} can not be converted to string.");
				default:						throw new InvalidOperationException($"Invalid Data Type {this.DataType.ToString()}");
			}
		}

		public			DateTime		AsDateTime(CultureInfo culture = null)
		{
			if(culture == null)		culture = CultureInfo.InvariantCulture;

			switch(this.DataType)
			{
				case DataType.Date:				return ((DateTime)this.Data);
				case DataType.String:			return ((string)this.Data).ToDateTime();
				case DataType.Empty:
				case DataType.Number:
				case DataType.Boolean:
				case DataType.DefinitionList:
				case DataType.Prompt:			throw new InvalidOperationException($"DataType {this.DataType.ToString()} can not be converted to datetime.");
				default:						throw new InvalidOperationException($"Invalid Data Type {this.DataType.ToString()}");
			}
		}

		public			double		AsNumber(CultureInfo culture = null)
		{
			if(culture == null)		culture = CultureInfo.InvariantCulture;

			switch(this.DataType)
			{
				case DataType.Number:
					if (this.Data is Double)
						return ((double)this.Data);
					if (this.Data is Int32)
						return Convert.ToDouble(this.Data);
					break;

				case DataType.String:
				{
					double d;
					if(Double.TryParse((string)this.Data, out d))
						return d;
					break;
				}
				case DataType.Boolean:			return ((bool)this.Data) ? 1.0 : 0.0;
				case DataType.Empty:
				case DataType.Date:
				case DataType.DefinitionList:
				case DataType.Prompt:			break;
				default:						throw new InvalidOperationException($"Invalid Data Type {this.DataType.ToString()}");
			}
			throw new InvalidOperationException($"Value '{this.Data.ToString()}' can not be converted into a number.");

		}

		public			bool		AsBoolean(CultureInfo culture = null)
		{
			if(culture == null)		culture = CultureInfo.InvariantCulture;

			switch(this.DataType)
			{
				case DataType.Boolean:			return ((bool)this.Data);
				case DataType.Number:
					if (this.Data is Double)
						return ((double)this.Data) != 0.0;
					if (this.Data is Int32)
						return ((Int32) this.Data) != 0;
					break;
				case DataType.String:			return ((string)this.Data).Length > 0;
				case DataType.Empty:			return false;
				case DataType.Date:
				case DataType.DefinitionList:
				case DataType.Prompt:			return true;
				default:						throw new InvalidOperationException($"Invalid Data Type {this.DataType.ToString()}");
			}
			throw new InvalidOperationException($"Value '{this.Data.ToString()}' can not be converted into a boolean.");
		}
#if false// OBSOLETE
		public string Finish(Formatting? format, Presentation? presentation, CultureInfo culture = null)
		{
			if(this.DataType == DataType.Empty)
				return String.Empty;
			else
			{
				var formatted	= format.HasValue ? format.Value.Format(this, culture) : this.AsString(culture);
				return presentation.HasValue ? presentation.Value.Present(formatted) : formatted;
			}
		}
#endif
		public Value ToNumber(CultureInfo culture = null)
		{
			double	n	= double.NaN;

			switch(this.DataType)
			{
				case DataType.String:
				{
					if(!double.TryParse(((string)this.Data), out n))
						n = double.NaN;
					break;
				}
				case DataType.Number:
					if (this.Data is Double)
						n = ((double)this.Data);
					else
						n = Convert.ToDouble(this.Data);
					break;

				case DataType.Date:				n = Math.Round(((DateTime)this.Data).Ticks / 10000.0);	break;
				case DataType.Boolean:			n = ((bool)this.Data) ? 1.0 : 0.0;						break;
				case DataType.DefinitionList:	n = ((ListValue)this.Data).Length;						break;
			}

			return new Value(n, DataType.Number);
		}

		public Value ToPrimitive(CultureInfo culture = null)
		{
			switch(this.DataType)
			{
				case DataType.DefinitionList:	return new Value(((ListValue)this.Data).Length, DataType.Number);
				case DataType.String:
				{
					double	n;
					if(double.TryParse((string)this.Data, out n))
						return new Value(n, DataType.Number);
					else
						return new Objects.Functions.Value((string)this.Data, DataType.String);
				}
				case DataType.Boolean:			return new Value((bool)this.Data ? 1.0 : 0.0, DataType.Number);
				case DataType.Prompt:			throw new InvalidCastException("Can not convert Prompts to primative.");
				default:
					return this;
			}
		}
#endregion
#region Static Methods
		public static Value Create(string value, DataType dataType)
		{
			if(String.IsNullOrWhiteSpace(value))
				return new Value(null, DataType.Empty);

			switch(dataType)
			{
				case DataType.String:
				{
					return new Value(value, dataType);
				}

				case DataType.Boolean:
				{
					if(String.Equals(value, "true", StringComparison.InvariantCultureIgnoreCase))
						return new Value(true, dataType);
					else
					if(String.Equals(value, "false", StringComparison.InvariantCultureIgnoreCase))
						return new Value(false, dataType);
					else
						return new Value(null, DataType.Empty);
				}

				case DataType.Date:
				{
					try
					{
						return new Value(value.ToDateTime(), dataType);
					}
					catch(Exception)
					{
						return new Value(null, DataType.Empty);
					}
				}

				case DataType.Number:
				{
					double		n;
					if(Double.TryParse(value, out n))
						return new Value(n, dataType);
					else
						return new Value(null, DataType.Empty);
				}

				case DataType.Prompt:
				case DataType.DefinitionList:
				{
					throw new ArgumentException($"Can not convert a string into data type {dataType.ToString()}.", nameof(dataType));
				}

				default:
				{
					throw new ArgumentException($"Unrecognized data type {dataType.ToString()}.", nameof(dataType));
				}
			}
		}
#endregion
#region IEquatable<Value>
		//The Abstract Equality Comparison Algorithm http://www.ecma-international.org/ecma-262/5.1/#sec-11.9.3
		public bool Equals(Value that)
		{
			if(this.DataType == that.DataType)
			{
				if(this.DataType == DataType.UNKNOWN)
					return true;
				else
				if(this.DataType == DataType.Empty)
					return true;
				else
				if(this.DataType == DataType.Number)
					return ((double)this.Data).Equals((double)that.Data);
				else
				if(this.DataType == DataType.String)
					return ((string)this.Data).Equals((string)that.Data);
				else
				if(this.DataType == DataType.Boolean)
					return ((bool)this.Data).Equals((bool)that.Data);
				else
				if(this.DataType == DataType.Date)
					return ((DateTime)this.Data).Equals((DateTime)that.Data);
				else
				if(this.DataType == DataType.DefinitionList)
					return ((ListValue)this.Data).Length.Equals(((ListValue)that.Data).Length);
				else
					return false;
			}
			else
			{
				if(this.DataType == DataType.Empty && that.DataType == DataType.UNKNOWN)
					return true;
				else
				if(this.DataType == DataType.UNKNOWN && that.DataType == DataType.Empty)
					return true;
				else
				if(this.DataType == DataType.Number && that.DataType == DataType.String)
					return this.Equals(that.ToNumber());
				else
				if(this.DataType == DataType.String && that.DataType == DataType.Number)
					return this.ToNumber().Equals(that);
				else
				if(this.DataType == DataType.Boolean)
					return this.ToNumber().Equals(that);
				else
				if(that.DataType == DataType.Boolean)
					return this.Equals(that.ToNumber());
				else
				if((this.DataType == DataType.String || this.DataType == DataType.Number) && that.DataType.IsObject())
					return this.Equals(that.ToPrimitive());
				else
				if(this.DataType.IsObject() && (that.DataType == DataType.String || that.DataType == DataType.Number))
					return this.ToPrimitive().Equals(that);
				else
					return false;
			}
		}
#endregion
#region IEquatable
		public override bool Equals(object obj)
		{
			return this.Equals(new Value(obj));
		}

		public override int GetHashCode()
		{
			return base.GetHashCode();
		}
#endregion
#region IComparable<Value>
		//The Anstract Relational Comparison Algorithm http://www.ecma-international.org/ecma-262/5.1/#sec-11.8.5
		public int CompareTo(Value that)
		{
			var px	= this.ToPrimitive();
			var py	= that.ToPrimitive();

			if(px.DataType == DataType.String || py.DataType == DataType.String)
				return ((string)px.Data).CompareTo((string)py.Data);
			else
			{
				var nx	= px.ToNumber();
				var ny	= py.ToNumber();
				return ((double)nx.Data).CompareTo((double)ny.Data);
			}
		}
#endregion
#region IComparable
		public int CompareTo(object that)
		{
			return this.CompareTo(new Value(that));
		}
#endregion
#region IDisposable
		bool disposed = false;

		public void Dispose()
		{
			Dispose(true);
			GC.SuppressFinalize(this);
		}
		protected virtual void Dispose(bool disposing)
		{
			if(disposed)
				return;

			if(disposing)
			{
			}
		}
#endregion
	}
}

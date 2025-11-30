#region License
// Copyright (c) 2007 James Newton-King
//
// Permission is hereby granted, free of charge, to any person
// obtaining a copy of this software and associated documentation
// files (the "Software"), to deal in the Software without
// restriction, including without limitation the rights to use,
// copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the
// Software is furnished to do so, subject to the following
// conditions:
//
// The above copyright notice and this permission notice shall be
// included in all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
// EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
// OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
// NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
// HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
// WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
// FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
// OTHER DEALINGS IN THE SOFTWARE.

// This is a Modified version of the original, it takes into account
// Enums that are marked as 'Obsolete' and will not use their values
// for serialization, but will continue to use them for deserialization
#endregion

using System;
using System.Globalization;
using Newtonsoft.Json;

namespace Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Serialization
{
	/// <summary>
	/// Converts an <see cref="Enum"/> to and from its name string value.
	/// </summary>
	public class ElizaEnumConverter : JsonConverter
	{
		/// <summary>
		/// Gets or sets a value indicating whether the written enum text should be camel case.
		/// </summary>
		/// <value><c>true</c> if the written enum text will be camel case; otherwise, <c>false</c>.</value>
		public bool CamelCaseText			{ get; set; }

		/// <summary>
		/// Gets or sets a value indicating whether integer values are allowed when deserializing.
		/// </summary>
		/// <value><c>true</c> if integers are allowed when deserializing; otherwise, <c>false</c>.</value>
		public bool AllowIntegerValues		{ get; set; }

		/// <summary>
		/// Initializes a new instance of the <see cref="ElizaEnumConverter"/> class.
		/// </summary>
		public ElizaEnumConverter()
		{
			this.AllowIntegerValues = true;
		}

		/// <summary>
		/// Initializes a new instance of the <see cref="ElizaEnumConverter"/> class.
		/// </summary>
		/// <param name="camelCaseText"><c>true</c> if the written enum text will be camel case; otherwise, <c>false</c>.</param>
		public ElizaEnumConverter(bool camelCaseText)
			:this()
		{
			this.CamelCaseText = camelCaseText;
		}

		/// <summary>
		/// Writes the JSON representation of the object.
		/// </summary>
		/// <param name="writer">The <see cref="JsonWriter"/> to write to.</param>
		/// <param name="value">The value.</param>
		/// <param name="serializer">The calling serializer.</param>
		public override void WriteJson(JsonWriter writer, object value, JsonSerializer serializer)
		{
			if (value == null)
			{
				writer.WriteNull();
				return;
			}

			Enum e = (Enum)value;

			string enumName = e.ToString("G");

			if(char.IsNumber(enumName[0]) || enumName[0] == '-')
			{
				// enum value has no name so write number
				writer.WriteValue(value);
			}
			else
			{
				Type enumType = e.GetType();

				string finalName = EnumUtility.ToEnumName(enumType, enumName, CamelCaseText);

				writer.WriteValue(finalName);
			}
		}

		/// <summary>
		/// Reads the JSON representation of the object.
		/// </summary>
		/// <param name="reader">The <see cref="JsonReader"/> to read from.</param>
		/// <param name="objectType">Type of the object.</param>
		/// <param name="existingValue">The existing value of object being read.</param>
		/// <param name="serializer">The calling serializer.</param>
		/// <returns>The object value.</returns>
		public override object ReadJson(JsonReader reader, Type objectType, object existingValue, JsonSerializer serializer)
		{
			bool	isNullable	= objectType.IsNullable();

			if(reader.TokenType == JsonToken.Null)
			{
				if(!isNullable)
					throw new JsonSerializationException($"Cannot convert null value to {objectType}");

				return null;
			}

			Type targetType = isNullable ? Nullable.GetUnderlyingType(objectType) : objectType;

			try
			{
				if(reader.TokenType == JsonToken.String)
				{
					string enumText = reader.Value.ToString();

					return EnumUtility.ParseEnumName(enumText, isNullable, !AllowIntegerValues, targetType);
				}
				else
				if(reader.TokenType == JsonToken.Integer)
				{
					if(!AllowIntegerValues)
						throw new JsonSerializationException($"Integer value {reader.Value} is not allowed.");

					object value	= reader.Value;
					if(targetType == typeof(object))
						return reader.Value;
					else
					if(value == null && targetType.IsNullable())
						return null;
					else
					if(value is string)
						return Enum.Parse(targetType, value.ToString(), true);
					else
					if(value.GetType().IsInteger())
						return Enum.ToObject(targetType, value);
					else
						return Convert.ChangeType(value, targetType, CultureInfo.InvariantCulture);
				}
			}
			catch(Exception ex)
			{
				throw new JsonSerializationException($"Error converting value {reader.Value/*FormatForPrint*/} to type '{objectType}'.", ex);
			}

			// we don't actually expect to get here.
			throw new JsonSerializationException($"Unexpected token {reader.TokenType} when parsing enum.");
		}

		/// <summary>
		/// Determines whether this instance can convert the specified object type.
		/// </summary>
		/// <param name="objectType">Type of the object.</param>
		/// <returns>
		/// <c>true</c> if this instance can convert the specified object type; otherwise, <c>false</c>.
		/// </returns>
		public override bool CanConvert(Type objectType)
		{
			Type t = objectType.IsNullable()
				? Nullable.GetUnderlyingType(objectType)
				: objectType;

			return t.IsEnum;
		}
	}
}


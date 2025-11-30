using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Runtime.Serialization;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum SpokenAs
	{
		[Description("UNKNOWN")]										UNKNOWN,
		[Description("First Name")]										FirstName,			//StdPrompts.FirstNameStatement
		[Description("Last Name")]										LastName,			//StdPrompts.LastNameStatement
		[Description("Full Name")]										FullName,			//StdPrompts.FullNameStatement
		[Description("Phone Number")]									Phone,				//StdPrompts.PhoneStatement
		[Description("Address")]										Address,			//StdPrompts.AddressStatement
		[Description("Text")]											Text,				//StdPrompts.TextStatement
		[Description("Commercial Entity")]								CommercialEntity,	//StdPrompts.CommercialEntityStatement
		[Description("Drug Name")]										DrugName,			//StdPrompts.DrugNameStatement
		[Description("NDC Drug Name Only")]								NdcDrugNameOnly,	//StdPrompts.NdcDrugNameOnlyStatement
		[Description("NDC Drug Name")]									NdcDrugName,		//StdPrompts.NdcDrugNameStatement
		[Description("Date")]											Date,				//StdPrompts.DateStatement
		[Description("Time")]											Time,				//StdPrompts.TimeStatement
		[Description("Year")]											Year,				//StdPrompts.YearStatement
		[Description("Month")]											Month,				//StdPrompts.MonthStatement
		[Description("Date (MDY)")]										DateMDY,			//StdPrompts.MDYStatement
		[Description("Digits")]											Digits,				//StdPrompts.DigitsStatement
		[Description("Alpha & Digits")]									AlphaDigits,		//StdPrompts.AlphaDigitsStatement
		[Description("DTMF")]											DTMF,				//StdPrompts.DTMFStatement
		[Description("Number")]											Number,				//StdPrompts.NumberStatement
		[Description("Custom")]											Custom,				//StdPrompts.SpeakCustomPrompt
		[Description("List")]											List,				//Implemented by CodeGen

		[Obsolete("Name is obsolete",				true)]
		[EnumMember(Value="FullName")]									Name				= FullName,
		[Obsolete("PhoneNumber is obsolete",		true)]
		[EnumMember(Value="Phone")]										PhoneNumber			= Phone,
		[Obsolete("City is obsolete",				true)]
		[EnumMember(Value="Address")]									City				= Address,
		[Obsolete("State is obsolete",				true)]
		[EnumMember(Value="Address")]									State				= Address,
		[Obsolete("ZipCode is obsolete",			true)]
		[EnumMember(Value="Address")]									ZipCode				= Address,
		[Obsolete("Country is obsolete",			true)]
		[EnumMember(Value="Address")]									Country				= Address,
		[Obsolete("LettersAndNumbers is obsolete",	true)]
		[EnumMember(Value="AlphaDigits")]								LettersAndNumbers	= AlphaDigits,
		[Obsolete("Drug is obsolete",				true)]
		[EnumMember(Value ="DrugName")]									Drug				= DrugName,
		[Obsolete("NDC is obsolete",				true)]
		[EnumMember(Value="NdcDrugName")]								NDC					= NdcDrugName,
	}

	public static class SpokenAs_Extensions
	{
		private static IDictionary<SpokenAs, IList<DataType>>	accepts = new Dictionary<SpokenAs, IList<DataType>>
		{
			{ SpokenAs.FirstName,			new List<DataType> { DataType.String										} },
			{ SpokenAs.LastName,			new List<DataType> { DataType.String										} },
			{ SpokenAs.FullName,			new List<DataType> { DataType.String										} },
			{ SpokenAs.Phone,				new List<DataType> { DataType.String										} },
			{ SpokenAs.Address,				new List<DataType> { DataType.String										} },
			{ SpokenAs.Text,				new List<DataType> { DataType.String										} },
			{ SpokenAs.CommercialEntity,	new List<DataType> { DataType.String										} },
			{ SpokenAs.DrugName,			new List<DataType> { DataType.String										} },
			{ SpokenAs.NdcDrugNameOnly,		new List<DataType> { DataType.String										} },
			{ SpokenAs.NdcDrugName,			new List<DataType> { DataType.String										} },
			{ SpokenAs.Date,				new List<DataType> { DataType.Date											} },
			{ SpokenAs.Time,				new List<DataType> { DataType.Date											} },
			{ SpokenAs.Year,				new List<DataType> { DataType.Date,		DataType.Number						} },
			{ SpokenAs.Month,				new List<DataType> { DataType.Date,		DataType.Number,	DataType.String	} },
			{ SpokenAs.DateMDY,				new List<DataType> { DataType.Date											} },
			{ SpokenAs.Digits,				new List<DataType> { DataType.Number										} },
			{ SpokenAs.AlphaDigits,			new List<DataType> { DataType.String										} },
			{ SpokenAs.DTMF,				new List<DataType> { DataType.String										} },
			{ SpokenAs.Number,				new List<DataType> { DataType.Number										} },
			{ SpokenAs.Custom,				new List<DataType> { DataType.String										} },
			{ SpokenAs.List,				new List<DataType> {														} },
		};

		public static bool WillAccept(this SpokenAs spokenAs, DataType dataType)
		{
			return	dataType == DataType.DefinitionList || accepts.ContainsKey(spokenAs) && accepts[spokenAs].Contains(dataType);
		}

		public static string ToJS(this SpokenAs spokenAs)
		{
			switch(spokenAs)
			{
				case SpokenAs.FirstName:		return "SpokenAs.FirstName";
				case SpokenAs.LastName:			return "SpokenAs.LastName";
				case SpokenAs.FullName:			return "SpokenAs.FullName";
				case SpokenAs.Phone:			return "SpokenAs.Phone";
				case SpokenAs.Address:			return "SpokenAs.Address";
				case SpokenAs.Text:				return "SpokenAs.Text";
				case SpokenAs.CommercialEntity:	return "SpokenAs.CommercialEntity";
				case SpokenAs.DrugName:			return "SpokenAs.DrugName";
				case SpokenAs.NdcDrugNameOnly:	return "SpokenAs.NdcDrugNameOnly";
				case SpokenAs.NdcDrugName:		return "SpokenAs.NdcDrugName";
				case SpokenAs.Date:				return "SpokenAs.Date";
				case SpokenAs.Time:				return "SpokenAs.Time";
				case SpokenAs.Year:				return "SpokenAs.Year";
				case SpokenAs.Month:			return "SpokenAs.Month";
				case SpokenAs.DateMDY:			return "SpokenAs.DateMDY";
				case SpokenAs.Digits:			return "SpokenAs.Digits";
				case SpokenAs.AlphaDigits:		return "SpokenAs.AlphaDigits";
				case SpokenAs.DTMF:				return "SpokenAs.DTMF";
				case SpokenAs.Number:			return "SpokenAs.Number";
				case SpokenAs.Custom:			return "SpokenAs.Custom";
				case SpokenAs.List:				return "SpokenAs.List";
				default:						return "SpokenAs.UNKNOWN";
			}
		}
	}
}

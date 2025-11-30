using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.NovaHtmlPreparation
{
	/// <summary>
	/// Exception that delivers an IErrorDetails object.
	/// </summary>
	public class ErrorDetailsException : Exception
	{
		public ErrorDetailsException(IErrorDetails errorDetails, Exception innerException = null) : base(errorDetails.ErrorMessage, innerException)
		{
			ErrorDetails = errorDetails;
		}

		/// <summary>
		/// The payload.
		/// </summary>
		public IErrorDetails ErrorDetails { get; private set; }
	}
}

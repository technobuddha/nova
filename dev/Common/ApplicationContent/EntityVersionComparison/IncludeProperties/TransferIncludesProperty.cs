using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties
{
	public class TransferIncludesProperty : 
		BaseEntityStateIncludesProperty<Transfer, TransferType>
	{
		protected override string GetPropertyNameWithValue()
		{
			return nameof(Transfer.TransferType);
		}

		protected override void Prepare()
		{
			Register(TransferType.TRANSFER,  // omits Whisper, WhisperLoop, LiveAgentApplication, Presence, and Post Accept
					nameof(Transfer.CallerID),
					nameof(Transfer.Intro),
					nameof(Transfer.IvrNavigation),
					nameof(Transfer.Music),
					nameof(Transfer.TransferLabel),
					nameof(Transfer.TransferNumber)
				);
			Register(TransferType.TRANSFER_WHISPER, // omits LiveAgentApplication, Presence and Post Accept
					nameof(Transfer.CallerID),
					nameof(Transfer.Intro),
					nameof(Transfer.IvrNavigation),
					nameof(Transfer.Music),
					nameof(Transfer.TransferLabel),
					nameof(Transfer.TransferNumber),
					nameof(Transfer.Whisper),
					nameof(Transfer.WhisperLoopCount)
				);
			Register(TransferType.TRANSFER_INTERACTIVE, // omits LiveAgentApplication
					nameof(Transfer.CallerID),
					nameof(Transfer.Intro),
					nameof(Transfer.IvrNavigation),
					nameof(Transfer.Music),
					nameof(Transfer.PostAccept),
					nameof(Transfer.Presence),
					nameof(Transfer.TransferLabel),
					nameof(Transfer.TransferNumber),
					nameof(Transfer.Whisper),
					nameof(Transfer.WhisperLoopCount)
				);
			Register(TransferType.TRANSFER_LIVEAGENT, // omits nothing
					nameof(Transfer.LiveAgentApplication),
					nameof(Transfer.CallerID),
					nameof(Transfer.Intro),
					nameof(Transfer.IvrNavigation),
					nameof(Transfer.Music),
					nameof(Transfer.PostAccept),
					nameof(Transfer.Presence),
					nameof(Transfer.TransferLabel),
					nameof(Transfer.TransferNumber),
					nameof(Transfer.Whisper),
					nameof(Transfer.WhisperLoopCount)
				);
		}
	}
}

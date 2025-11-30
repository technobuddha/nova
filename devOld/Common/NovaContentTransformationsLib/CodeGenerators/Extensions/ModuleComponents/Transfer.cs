using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this Transfer transfer, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js			= new JS();
			var tabs		= new string('\t', indent);
			var methodName	= string.Format("Invoke_{0}", transfer.TransferLabel.ToJSVariable());

			generator.AddContentMethod
			(	methodName,
				() =>
				{
					var method	= new JS();
					var t		= "\t\t";

					method.FunctionHeader(methodName);

					if(transfer.TransferType == TransferType.TRANSFER_LIVEAGENT)
					{
						method.Append(t).AppendLine("var whisper	= String.empty;");
						method.Append(t).Append("var success = application.LiveAgentRepository.Add(application.Current.User, applicaiton.Current.Session, ").Append(transfer.LiveAgentApplication.ToJSString()).AppendLine(").split(':');");

						method.Append(t).AppendLine("if(success[0] === 'Success')");
						method.Append(t).AppendLine("{");
						method.Append(t).Append('\t').AppendLine("if(success.length >= 1)");
						method.Append(t).Append('\t').AppendLine("{");
						method.Append(t).Append('\t').Append('\t').AppendLine("for(var i = 0; i < success[1].length; i++)");
						method.Append(t).Append('\t').Append('\t').Append('\t').AppendLine("whisper += '{../COMMON/DTMF/DTMF_' + success[1].charAt(i) + '}';");
						method.Append(t).Append('\t').AppendLine("}");
						method.AppendLine();
						t = t + '\t';
					}

					method.Append(t).AppendLine("TheApplication.Transfer");
					method.Append(t).AppendLine("(");

					//transferNumber
					method.Append(t)
					.Append('\t').Append("/* transferNumber                   */ ")
					.Append(transfer.TransferNumber.ToString(generator)).AppendLine(",");

					//callerId
					method.Append(t)
					.Append('\t').Append("/* callerId                         */ ")
					.Append(transfer.CallerID.ToString(generator)).AppendLine(",");

					//initialPrompt
					method.Append(t).Append('\t').Append(transfer.Intro.ToJSComment(ignorePromptWarnings)).AppendLine();
					method.Append(t)
					.Append('\t').Append("/* initialPrompts                   */ ")
					.Append(transfer.Intro.ToJSCode(generator, transfer.ID)).AppendLine(',');

					//transferMusic
					method.Append(t).Append('\t').Append(transfer.Music.ToJSComment(ignorePromptWarnings)).AppendLine();
					method.Append(t)
					.Append('\t').Append("/* transferMusic                    */ ")
					.Append(transfer.Music.ToJSCode(generator, transfer.ID)).AppendLine(',');

					if
					(	transfer.TransferType == TransferType.TRANSFER_WHISPER
					||	transfer.TransferType == TransferType.TRANSFER_INTERACTIVE
					)
					{
						//whisperPrompt
						method.Append(t).Append('\t').Append(transfer.Whisper.ToJSComment(ignorePromptWarnings)).AppendLine();
						method.Append(t)
						.Append('\t').Append("/* whisperPrompt                    */ ")
						.Append(transfer.Whisper.ToJSCode(generator, transfer.ID)).AppendLine(',');
					}
					else
					if(transfer.TransferType == TransferType.TRANSFER_LIVEAGENT)
					{
						//whisperPrompt
						method.Append(t).Append('\t').Append(transfer.Whisper.ToJSComment(ignorePromptWarnings)).AppendLine();
						method.Append(t)
						.Append('\t').Append("/* whisperPrompt                    */ ")
						.AppendLine("whisper,");
					}
					else
					{
						//whisperPrompt
						method.Append(t)
						.Append('\t').Append("/* whisperPrompt                    */ ")
						.Append("null").AppendLine(",");
					}

					//dialTimeout
					method.Append(t)
					.Append('\t').Append("/* dialTimeout                      */ ")
					.Append("null").AppendLine(",");

					if
					(	transfer.TransferType == TransferType.TRANSFER_INTERACTIVE
					||	transfer.TransferType == TransferType.TRANSFER_LIVEAGENT
					)
					{
						//loopWhisper
						method.Append(t)
						.Append('\t').Append("/* loopWhisper                      */ ")
						.Append("true").AppendLine(",");
					}
					else
					{
						//loopWhisper
						method.Append(t)
						.Append('\t').Append("/* loopWhisper                      */ ")
						.Append("false").AppendLine(",");
					}

					if
					(	transfer.TransferType == TransferType.TRANSFER_INTERACTIVE
					||	transfer.TransferType == TransferType.TRANSFER_LIVEAGENT
					)
					{
						//targetPresencePrompt
						method.Append(t).Append('\t').Append(transfer.Presence.ToJSComment(ignorePromptWarnings)).AppendLine();
						method.Append(t)
						.Append('\t').Append("/* targetPresencePrompt             */ ")
						.Append(transfer.Presence.ToJSCode(generator, transfer.ID)).AppendLine(',');
					}
					else
					{
						//targetPresencePrompt
						method.Append(t)
						.Append('\t').Append("/* targetPresencePrompt             */ ")
						.Append("null").AppendLine(",");
					}

					//targetPresenceGrammar
					method.Append(t)
					.Append('\t').Append("/* targetPresenceGrammar            */ ")
					.Append("null").AppendLine(",");

					//targetPresenceCategory
					method.Append(t)
					.Append('\t').Append("/* targetPresenceCategory           */ ")
					.Append("null").AppendLine(",");

					//targetPresenceResultValue
					method.Append(t)
					.Append('\t').Append("/* targetPresenceResultValue        */ ")
					.Append("null").AppendLine(",");

					//targetPresenceAcceptGrammar
					method.Append(t)
					.Append('\t').Append("/* targetPresenceAcceptGrammar      */ ")
					.Append("null").AppendLine(",");

					//targetConnectionAcceptCategory
					method.Append(t)
					.Append('\t').Append("/* targetConnectionAcceptCategory   */ ")
					.Append("null").AppendLine(",");

					//targetConnectionResultValue
					method.Append(t)
					.Append('\t').Append("/* targetConnectionResultValue      */ ")
					.Append("null").AppendLine(",");

					//talkTimeout
					method.Append(t)
					.Append('\t').Append("/* talkTimeout                      */ ")
					.Append("null").AppendLine(",");

					//ivrNavigationPrompt
					method.Append(t).Append('\t').Append(transfer.IvrNavigation.ToJSComment(ignorePromptWarnings)).AppendLine();
					method.Append(t)
					.Append('\t').Append("/* ivrNavigationPrompt              */ ")
					.Append(transfer.IvrNavigation.ToJSCode(generator, transfer.ID)).AppendLine(',');

					if
					(	transfer.TransferType == TransferType.TRANSFER_INTERACTIVE
					||	transfer.TransferType == TransferType.TRANSFER_LIVEAGENT
					)
					{
						//postAcceptTransferPrompt
						method.Append(t).Append('\t').Append(transfer.PostAccept.ToJSComment(ignorePromptWarnings)).AppendLine();
						method.Append(t)
						.Append('\t').Append("/* postAcceptTransferPrompt         */ ")
						.Append(transfer.PostAccept.ToJSCode(generator, transfer.ID)).AppendLine(',');
					}
					else
					{
						//postAcceptTransferPrompt
						method.Append(t)
						.Append('\t').Append("/* postAcceptTransferPrompt         */ ")
						.Append("null").AppendLine(",");
					}

					//whisperLoopRequiredCount
					method.Append(t)
					.Append('\t').Append("/* whisperLoopRequiredCount         */ ")
					.Append("null").AppendLine();

					method.Append(t).AppendLine(");");

					if(transfer.TransferType == TransferType.TRANSFER_LIVEAGENT)
					{
						t = t.Substring(0, t.Length - 1);

						method.Append(t).AppendLine("}");
					}

					method.FunctionFooter();

					return method;
				}
			);

			js.Append(tabs).Append(generator.CallMethod(methodName)).AppendLine(";");

			return js;
		}
	}
}

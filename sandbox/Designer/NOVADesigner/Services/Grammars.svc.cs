using Eliza.Nova.Common.ApplicationContent.Objects.Grammars;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Grammars;
using System;
using System.Collections.Generic;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
    [ServiceContract(Namespace = "")]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Grammars
	{
		[OperationContract]
		[WebInvoke(Method="POST")]
		public Message All()
		{
			GrammarCompilation	compilation = new GrammarCompilation(new List<string>(GrammarDataAccess.Cache.Keys), GrammarDataAccess.Semantics, GrammarDataAccess.Rules);

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<GrammarCompilation>(compilation),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);

		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped )]
		public Message Get(string name)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<GrammarDefinition>(GrammarDataAccess.Load(name)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);

		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Set(string name, string outreachType, string grammarDefinitionType, string language, string text, string original)
		{
			if(!string.IsNullOrWhiteSpace(original) && original != name)
			{
				GrammarDefinition	g = GrammarDataAccess.Load(original);
				if(g != null)
                    GrammarDataAccess.Delete(g);
            }


            OutreachType			ot;
			if(Enum.TryParse<OutreachType>(outreachType, out ot))
			{
				GrammarDefinitionType	gt;
				if(Enum.TryParse<GrammarDefinitionType>(grammarDefinitionType, out gt))
				{
					if(string.IsNullOrWhiteSpace(language))					language = null;

					GrammarDefinition GrammarDefinition = new GrammarDefinition(name, ot, gt, language, text);
                    GrammarDataAccess.Save(GrammarDefinition);
                }
            }
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest )]
		public void Del(string name)
		{
			GrammarDefinition g = GrammarDataAccess.Load(name);
            if (g != null)
                GrammarDataAccess.Delete(g);
        }
	}
}

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/theme'; import { useCopy } from '@/i18n';
export function ErrorCard({retry}:{retry:()=>void}){const copy=useCopy();return <View style={s.card}><Text style={s.text}>{copy.error}</Text><Pressable accessibilityRole="button" onPress={retry} style={s.btn}><Text style={s.btnText}>{copy.retry}</Text></Pressable></View>}
const s=StyleSheet.create({card:{margin:20,padding:20,borderRadius:20,backgroundColor:colors.card,borderWidth:1,borderColor:colors.edge},text:{color:colors.text,fontFamily:fonts.sans,fontSize:15},btn:{minHeight:48,marginTop:16,alignItems:'center',justifyContent:'center',backgroundColor:colors.accent,borderRadius:14},btnText:{color:colors.accentInk,fontFamily:fonts.sansBold}});

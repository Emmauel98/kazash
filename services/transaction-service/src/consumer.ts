// import { consumer } from "./kafka/client";
// import { SendGridNotifier } from "./notifier/sendgrid";
// import { EachMessagePayload } from "kafkajs";

// export const kafkaConsumer = async () => {
//   try {
//     await consumer.subscribe({ topic: "transfer.completed" });
//     await consumer.subscribe({ topic: "transfer.failed" });

//     await consumer.run({
//       eachMessage: async ({ topic, message }: EachMessagePayload) => {
//         const payload = JSON.parse(message.value!.toString());

//         if (topic === "transfer.completed") {
//           await SendGridNotifier.sendEmail(
//             payload.fromEmail,
//             "Transfer sent",
//             `You sent ${payload.amount}`
//           );
//           await SendGridNotifier.sendEmail(
//             payload.toEmail,
//             "Transfer received",
//             `You received ${payload.amount}`
//           );
//         } else {
//           await SendGridNotifier.sendEmail(
//             payload.fromEmail,
//             "Transfer failed",
//             `Failed: ${payload.error}`
//           );
//         }
//       },
//     });
//   } catch (error) {
//     console.log(error);
//   }
// };

// Render settings: sharp 1080p H.264 with high-bitrate audio
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(15);
Config.setPixelFormat("yuv420p");
Config.setAudioBitrate("320k");
Config.setOverwriteOutput(true);
